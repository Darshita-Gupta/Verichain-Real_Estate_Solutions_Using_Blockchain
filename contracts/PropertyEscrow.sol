// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PropertyEscrow
 * @dev Smart contract escrow for secure property NFT transfers
 * Holds buyer funds and seller NFT until conditions are met
 */
contract PropertyEscrow is ReentrancyGuard, Ownable {
    
    struct Escrow {
        uint256 escrowId;
        address seller;
        address buyer;
        address nftContract;
        uint256 tokenId;
        uint256 price;
        uint256 createdAt;
        uint256 expiresAt;
        EscrowStatus status;
        bool sellerApproved;
        bool buyerApproved;
    }
    
    enum EscrowStatus {
        Active,
        Completed,
        Cancelled,
        Disputed,
        Expired
    }
    
    uint256 private _escrowIdCounter;
    uint256 public platformFeePercent = 2; // 2% platform fee
    address public platformFeeRecipient;
    
    // Escrow ID => Escrow details
    mapping(uint256 => Escrow) public escrows;
    
    // Token ID => Active escrow ID (prevent multiple escrows for same NFT)
    mapping(address => mapping(uint256 => uint256)) public activeEscrowForToken;
    
    // Events
    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed seller,
        address indexed buyer,
        uint256 tokenId,
        uint256 price
    );
    
    event EscrowCompleted(
        uint256 indexed escrowId,
        address indexed seller,
        address indexed buyer,
        uint256 tokenId
    );
    
    event EscrowCancelled(uint256 indexed escrowId, string reason);
    event EscrowDisputed(uint256 indexed escrowId, address indexed disputedBy);
    event FundsDeposited(uint256 indexed escrowId, address indexed buyer, uint256 amount);
    event FundsRefunded(uint256 indexed escrowId, address indexed buyer, uint256 amount);
    
    constructor(address _platformFeeRecipient) Ownable(msg.sender) {
        require(_platformFeeRecipient != address(0), "Invalid fee recipient");
        platformFeeRecipient = _platformFeeRecipient;
    }
    
    /**
     * @dev Create a new escrow for property sale
     * @param nftContract Address of the PropertyNFT contract
     * @param tokenId Token ID of the property
     * @param buyer Address of the buyer
     * @param price Sale price in wei
     * @param durationDays How long the escrow is valid
     */
    function createEscrow(
        address nftContract,
        uint256 tokenId,
        address buyer,
        uint256 price,
        uint256 durationDays
    ) external nonReentrant returns (uint256) {
        require(buyer != address(0), "Invalid buyer address");
        require(price > 0, "Price must be greater than 0");
        require(durationDays > 0 && durationDays <= 90, "Duration must be 1-90 days");
        
        IERC721 nft = IERC721(nftContract);
        require(nft.ownerOf(tokenId) == msg.sender, "Not the NFT owner");
        require(
            activeEscrowForToken[nftContract][tokenId] == 0,
            "Active escrow exists for this token"
        );
        
        uint256 escrowId = _escrowIdCounter++;
        uint256 expiresAt = block.timestamp + (durationDays * 1 days);
        
        escrows[escrowId] = Escrow({
            escrowId: escrowId,
            seller: msg.sender,
            buyer: buyer,
            nftContract: nftContract,
            tokenId: tokenId,
            price: price,
            createdAt: block.timestamp,
            expiresAt: expiresAt,
            status: EscrowStatus.Active,
            sellerApproved: true, // Seller auto-approves by creating
            buyerApproved: false
        });
        
        activeEscrowForToken[nftContract][tokenId] = escrowId;
        
        emit EscrowCreated(escrowId, msg.sender, buyer, tokenId, price);
        
        return escrowId;
    }
    
    /**
     * @dev Buyer deposits funds into escrow
     */
    function depositFunds(uint256 escrowId) external payable nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        
        require(escrow.status == EscrowStatus.Active, "Escrow not active");
        require(msg.sender == escrow.buyer, "Only buyer can deposit");
        require(msg.value == escrow.price, "Incorrect amount");
        require(block.timestamp < escrow.expiresAt, "Escrow expired");
        
        escrow.buyerApproved = true;
        
        emit FundsDeposited(escrowId, msg.sender, msg.value);
        
        // Auto-execute if both parties approved
        if (escrow.sellerApproved && escrow.buyerApproved) {
            _executeEscrow(escrowId);
        }
    }
    
    /**
     * @dev Execute the escrow transfer (internal)
     */
    function _executeEscrow(uint256 escrowId) private {
        Escrow storage escrow = escrows[escrowId];
        
        require(escrow.status == EscrowStatus.Active, "Escrow not active");
        require(escrow.sellerApproved && escrow.buyerApproved, "Not fully approved");
        
        IERC721 nft = IERC721(escrow.nftContract);
        
        // Verify seller still owns the NFT
        require(nft.ownerOf(escrow.tokenId) == escrow.seller, "Seller no longer owns NFT");
        
        // Calculate fees
        uint256 platformFee = (escrow.price * platformFeePercent) / 100;
        uint256 sellerAmount = escrow.price - platformFee;
        
        // Transfer NFT to buyer
        nft.safeTransferFrom(escrow.seller, escrow.buyer, escrow.tokenId);
        
        // Transfer funds to seller
        (bool sellerSuccess, ) = escrow.seller.call{value: sellerAmount}("");
        require(sellerSuccess, "Seller payment failed");
        
        // Transfer platform fee
        (bool feeSuccess, ) = platformFeeRecipient.call{value: platformFee}("");
        require(feeSuccess, "Fee payment failed");
        
        // Update escrow status
        escrow.status = EscrowStatus.Completed;
        delete activeEscrowForToken[escrow.nftContract][escrow.tokenId];
        
        emit EscrowCompleted(escrowId, escrow.seller, escrow.buyer, escrow.tokenId);
    }
    
    /**
     * @dev Cancel escrow (only if not funded or expired)
     */
    function cancelEscrow(uint256 escrowId, string memory reason) external nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        
        require(escrow.status == EscrowStatus.Active, "Escrow not active");
        require(
            msg.sender == escrow.seller || msg.sender == escrow.buyer,
            "Not authorized"
        );
        
        // If buyer has deposited, only allow cancellation if expired
        if (escrow.buyerApproved) {
            require(block.timestamp >= escrow.expiresAt, "Cannot cancel funded escrow before expiry");
            
            // Refund buyer
            (bool success, ) = escrow.buyer.call{value: escrow.price}("");
            require(success, "Refund failed");
            
            emit FundsRefunded(escrowId, escrow.buyer, escrow.price);
        }
        
        escrow.status = EscrowStatus.Cancelled;
        delete activeEscrowForToken[escrow.nftContract][escrow.tokenId];
        
        emit EscrowCancelled(escrowId, reason);
    }
    
    /**
     * @dev Raise a dispute
     */
    function raiseDispute(uint256 escrowId) external {
        Escrow storage escrow = escrows[escrowId];
        
        require(escrow.status == EscrowStatus.Active, "Escrow not active");
        require(
            msg.sender == escrow.seller || msg.sender == escrow.buyer,
            "Not authorized"
        );
        
        escrow.status = EscrowStatus.Disputed;
        
        emit EscrowDisputed(escrowId, msg.sender);
    }
    
    /**
     * @dev Resolve dispute (admin only)
     * @param refundBuyer If true, refund buyer; if false, pay seller
     */
    function resolveDispute(uint256 escrowId, bool refundBuyer) 
        external 
        onlyOwner 
        nonReentrant 
    {
        Escrow storage escrow = escrows[escrowId];
        
        require(escrow.status == EscrowStatus.Disputed, "Not disputed");
        require(escrow.buyerApproved, "No funds to resolve");
        
        if (refundBuyer) {
            // Refund buyer
            (bool success, ) = escrow.buyer.call{value: escrow.price}("");
            require(success, "Refund failed");
            
            emit FundsRefunded(escrowId, escrow.buyer, escrow.price);
        } else {
            // Pay seller (minus platform fee)
            uint256 platformFee = (escrow.price * platformFeePercent) / 100;
            uint256 sellerAmount = escrow.price - platformFee;
            
            (bool sellerSuccess, ) = escrow.seller.call{value: sellerAmount}("");
            require(sellerSuccess, "Seller payment failed");
            
            (bool feeSuccess, ) = platformFeeRecipient.call{value: platformFee}("");
            require(feeSuccess, "Fee payment failed");
        }
        
        escrow.status = EscrowStatus.Completed;
        delete activeEscrowForToken[escrow.nftContract][escrow.tokenId];
    }
    
    /**
     * @dev Get escrow details
     */
    function getEscrow(uint256 escrowId) external view returns (Escrow memory) {
        return escrows[escrowId];
    }
    
    /**
     * @dev Update platform fee (admin only)
     */
    function setPlatformFee(uint256 newFeePercent) external onlyOwner {
        require(newFeePercent <= 10, "Fee too high"); // Max 10%
        platformFeePercent = newFeePercent;
    }
    
    /**
     * @dev Update fee recipient (admin only)
     */
    function setFeeRecipient(address newRecipient) external onlyOwner {
        require(newRecipient != address(0), "Invalid address");
        platformFeeRecipient = newRecipient;
    }
}

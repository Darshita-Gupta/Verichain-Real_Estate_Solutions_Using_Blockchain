// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title FlatNFT
 * @dev ERC721 NFT for individual flats in verified societies
 * Minted in batches by society owners after inspector approval
 */
contract FlatNFT is ERC721, ERC721URIStorage, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    
    uint256 private _tokenIdCounter;
    
    struct FlatMetadata {
        uint256 societyId;        // Society ID from SocietyRegistry
        string flatNumber;        // e.g., "101", "A-205"
        uint256 squareFeet;
        uint256 bedrooms;
        uint256 bathrooms;
        string floor;
        uint256 price;            // Price in wei
        address originalOwner;    // Society owner who minted
        uint256 mintedAt;
        bool isListed;            // Listed for sale
    }
    
    mapping(uint256 => FlatMetadata) public flats;
    mapping(uint256 => uint256[]) public societyFlats; // societyId => tokenIds
    
    event FlatMinted(
        uint256 indexed tokenId,
        uint256 indexed societyId,
        string flatNumber,
        address indexed owner
    );
    
    event FlatListed(uint256 indexed tokenId, uint256 price);
    event FlatUnlisted(uint256 indexed tokenId);
    event FlatSold(uint256 indexed tokenId, address indexed buyer, uint256 price);
    
    constructor() ERC721("PropChain Flat", "FLAT") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }
    
    /**
     * @dev Mint a single flat NFT (called during batch mint)
     */
    function mintFlat(
        address to,
        uint256 societyId,
        string memory flatNumber,
        uint256 squareFeet,
        uint256 bedrooms,
        uint256 bathrooms,
        string memory floor,
        uint256 price,
        string memory uri
    ) public onlyRole(MINTER_ROLE) returns (uint256) {
        require(to != address(0), "Invalid owner address");
        require(bytes(flatNumber).length > 0, "Flat number required");
        
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        flats[tokenId] = FlatMetadata({
            societyId: societyId,
            flatNumber: flatNumber,
            squareFeet: squareFeet,
            bedrooms: bedrooms,
            bathrooms: bathrooms,
            floor: floor,
            price: price,
            originalOwner: to,
            mintedAt: block.timestamp,
            isListed: false
        });
        
        societyFlats[societyId].push(tokenId);
        
        emit FlatMinted(tokenId, societyId, flatNumber, to);
        
        return tokenId;
    }
    
    /**
     * @dev Batch mint multiple flats at once
     */
    function batchMintFlats(
        address to,
        uint256 societyId,
        string[] memory flatNumbers,
        uint256[] memory squareFeets,
        uint256[] memory bedrooms,
        uint256[] memory bathrooms,
        string[] memory floors,
        uint256[] memory prices
    ) external onlyRole(MINTER_ROLE) returns (uint256[] memory) {
        require(flatNumbers.length > 0, "No flats to mint");
        require(
            flatNumbers.length == squareFeets.length &&
            flatNumbers.length == bedrooms.length &&
            flatNumbers.length == bathrooms.length &&
            flatNumbers.length == floors.length &&
            flatNumbers.length == prices.length,
            "Array length mismatch"
        );
        
        uint256[] memory tokenIds = new uint256[](flatNumbers.length);
        
        for (uint256 i = 0; i < flatNumbers.length; i++) {
            tokenIds[i] = mintFlat(
                to,
                societyId,
                flatNumbers[i],
                squareFeets[i],
                bedrooms[i],
                bathrooms[i],
                floors[i],
                prices[i],
                ""
            );
            
            // Auto-list for sale
            flats[tokenIds[i]].isListed = true;
            emit FlatListed(tokenIds[i], prices[i]);
        }
        
        return tokenIds;
    }
    
    /**
     * @dev List flat for sale
     */
    function listFlat(uint256 tokenId, uint256 price) external {
        require(ownerOf(tokenId) == msg.sender, "Not flat owner");
        require(price > 0, "Invalid price");
        
        flats[tokenId].isListed = true;
        flats[tokenId].price = price;
        
        emit FlatListed(tokenId, price);
    }
    
    /**
     * @dev Unlist flat from sale
     */
    function unlistFlat(uint256 tokenId) external {
        require(ownerOf(tokenId) == msg.sender, "Not flat owner");
        
        flats[tokenId].isListed = false;
        
        emit FlatUnlisted(tokenId);
    }
    
    /**
     * @dev Purchase a listed flat
     */
    function purchaseFlat(uint256 tokenId) external payable {
        require(flats[tokenId].isListed, "Flat not listed for sale");
        require(msg.value >= flats[tokenId].price, "Insufficient payment");
        
        address seller = ownerOf(tokenId);
        require(seller != msg.sender, "Cannot buy your own flat");
        
        uint256 price = flats[tokenId].price;
        
        // Transfer NFT to buyer
        _transfer(seller, msg.sender, tokenId);
        
        // Unlist after purchase (new owner can relist)
        flats[tokenId].isListed = false;
        
        // Transfer payment to seller
        (bool success, ) = payable(seller).call{value: price}("");
        require(success, "Payment transfer failed");
        
        // Refund excess payment
        if (msg.value > price) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - price}("");
            require(refundSuccess, "Refund failed");
        }
        
        emit FlatSold(tokenId, msg.sender, price);
    }
    
    /**
     * @dev Mark flat as sold (called by escrow contract)
     */
    function markAsSold(uint256 tokenId) external onlyRole(ADMIN_ROLE) {
        flats[tokenId].isListed = false;
        
        emit FlatSold(tokenId, ownerOf(tokenId), flats[tokenId].price);
    }
    
    /**
     * @dev Get flat details
     */
    function getFlat(uint256 tokenId) 
        external 
        view 
        returns (FlatMetadata memory) 
    {
        require(_ownerOf(tokenId) != address(0), "Flat does not exist");
        return flats[tokenId];
    }
    
    /**
     * @dev Get all flats in a society
     */
    function getSocietyFlats(uint256 societyId) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return societyFlats[societyId];
    }
    
    /**
     * @dev Get listed flats in a society
     */
    function getListedFlats(uint256 societyId) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256[] memory allFlats = societyFlats[societyId];
        uint256 listedCount = 0;
        
        // Count listed flats
        for (uint256 i = 0; i < allFlats.length; i++) {
            if (flats[allFlats[i]].isListed) {
                listedCount++;
            }
        }
        
        // Create array of listed flats
        uint256[] memory listed = new uint256[](listedCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allFlats.length; i++) {
            if (flats[allFlats[i]].isListed) {
                listed[index] = allFlats[i];
                index++;
            }
        }
        
        return listed;
    }
    
    // Required overrides
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

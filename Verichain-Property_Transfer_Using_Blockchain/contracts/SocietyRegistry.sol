// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title SocietyRegistry
 * @dev Registry for housing societies with inspector verification
 * Phase 1: Inspector verifies entire society once
 */
contract SocietyRegistry is AccessControl {
    bytes32 public constant INSPECTOR_ROLE = keccak256("INSPECTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    
    enum SocietyStatus { Pending, Verified, Rejected }
    
    struct Society {
        uint256 societyId;
        string name;
        string location;
        string city;
        string documentHash;      // SHA-256 hash of society legal documents
        address owner;            // Society owner (developer/seller)
        uint256 totalFlats;
        SocietyStatus status;
        address verifiedBy;       // Inspector who verified
        uint256 verifiedAt;
        uint256 createdAt;
    }
    
    struct BatchMintRequest {
        uint256 requestId;
        uint256 societyId;
        uint256 flatCount;
        string batchDataHash;     // Hash of Excel data
        bool approved;
        address requestedBy;
        address approvedBy;
        uint256 createdAt;
        uint256 approvedAt;
    }
    
    uint256 private _societyIdCounter;
    uint256 private _batchRequestIdCounter;
    
    mapping(uint256 => Society) public societies;
    mapping(uint256 => BatchMintRequest) public batchRequests;
    mapping(address => uint256[]) public ownerSocieties;
    mapping(uint256 => uint256[]) public societyBatchRequests;
    
    event SocietyRegistered(
        uint256 indexed societyId,
        string name,
        address indexed owner,
        string documentHash
    );
    
    event SocietyVerified(
        uint256 indexed societyId,
        address indexed inspector,
        uint256 timestamp
    );
    
    event SocietyRejected(
        uint256 indexed societyId,
        address indexed inspector,
        string reason
    );
    
    event BatchMintRequested(
        uint256 indexed requestId,
        uint256 indexed societyId,
        uint256 flatCount,
        address indexed owner
    );
    
    event BatchMintApproved(
        uint256 indexed requestId,
        uint256 indexed societyId,
        address indexed inspector
    );
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(INSPECTOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Register a new society (by developer/owner)
     */
    function registerSociety(
        string memory name,
        string memory location,
        string memory city,
        string memory documentHash,
        uint256 totalFlats
    ) external returns (uint256) {
        require(bytes(name).length > 0, "Name required");
        require(bytes(documentHash).length > 0, "Document hash required");
        require(totalFlats > 0, "Total flats must be > 0");
        
        uint256 societyId = _societyIdCounter;
        _societyIdCounter++;
        
        societies[societyId] = Society({
            societyId: societyId,
            name: name,
            location: location,
            city: city,
            documentHash: documentHash,
            owner: msg.sender,
            totalFlats: totalFlats,
            status: SocietyStatus.Pending,
            verifiedBy: address(0),
            verifiedAt: 0,
            createdAt: block.timestamp
        });
        
        ownerSocieties[msg.sender].push(societyId);
        
        emit SocietyRegistered(societyId, name, msg.sender, documentHash);
        
        return societyId;
    }
    
    /**
     * @dev Verify society (by inspector)
     */
    function verifySociety(uint256 societyId) external onlyRole(INSPECTOR_ROLE) {
        Society storage society = societies[societyId];
        require(society.createdAt > 0, "Society does not exist");
        require(society.status == SocietyStatus.Pending, "Already processed");
        
        society.status = SocietyStatus.Verified;
        society.verifiedBy = msg.sender;
        society.verifiedAt = block.timestamp;
        
        emit SocietyVerified(societyId, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Reject society (by inspector)
     */
    function rejectSociety(uint256 societyId, string memory reason) 
        external 
        onlyRole(INSPECTOR_ROLE) 
    {
        Society storage society = societies[societyId];
        require(society.createdAt > 0, "Society does not exist");
        require(society.status == SocietyStatus.Pending, "Already processed");
        
        society.status = SocietyStatus.Rejected;
        society.verifiedBy = msg.sender;
        society.verifiedAt = block.timestamp;
        
        emit SocietyRejected(societyId, msg.sender, reason);
    }
    
    /**
     * @dev Request batch mint of flats (by society owner)
     */
    function requestBatchMint(
        uint256 societyId,
        uint256 flatCount,
        string memory batchDataHash
    ) external returns (uint256) {
        Society storage society = societies[societyId];
        require(society.owner == msg.sender, "Not society owner");
        require(society.status == SocietyStatus.Verified, "Society not verified");
        require(flatCount > 0 && flatCount <= society.totalFlats, "Invalid flat count");
        
        uint256 requestId = _batchRequestIdCounter;
        _batchRequestIdCounter++;
        
        batchRequests[requestId] = BatchMintRequest({
            requestId: requestId,
            societyId: societyId,
            flatCount: flatCount,
            batchDataHash: batchDataHash,
            approved: false,
            requestedBy: msg.sender,
            approvedBy: address(0),
            createdAt: block.timestamp,
            approvedAt: 0
        });
        
        societyBatchRequests[societyId].push(requestId);
        
        emit BatchMintRequested(requestId, societyId, flatCount, msg.sender);
        
        return requestId;
    }
    
    /**
     * @dev Approve batch mint (by inspector)
     */
    function approveBatchMint(uint256 requestId) 
        external 
        onlyRole(INSPECTOR_ROLE) 
    {
        BatchMintRequest storage request = batchRequests[requestId];
        require(request.createdAt > 0, "Request does not exist");
        require(!request.approved, "Already approved");
        
        request.approved = true;
        request.approvedBy = msg.sender;
        request.approvedAt = block.timestamp;
        
        emit BatchMintApproved(requestId, request.societyId, msg.sender);
    }
    
    /**
     * @dev Get society details
     */
    function getSociety(uint256 societyId) 
        external 
        view 
        returns (Society memory) 
    {
        require(societies[societyId].createdAt > 0, "Society does not exist");
        return societies[societyId];
    }
    
    /**
     * @dev Get societies by owner
     */
    function getOwnerSocieties(address owner) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return ownerSocieties[owner];
    }
    
    /**
     * @dev Get batch requests for society
     */
    function getSocietyBatchRequests(uint256 societyId) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return societyBatchRequests[societyId];
    }
    
    /**
     * @dev Check if society is verified
     */
    function isSocietyVerified(uint256 societyId) external view returns (bool) {
        return societies[societyId].status == SocietyStatus.Verified;
    }
}

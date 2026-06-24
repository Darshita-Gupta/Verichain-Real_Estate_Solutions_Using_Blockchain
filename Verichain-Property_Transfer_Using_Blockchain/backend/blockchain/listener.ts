import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { propertyQueries, escrowQueries, transactionQueries } from "../database";

let provider: ethers.JsonRpcProvider;
let propertyNFTContract: ethers.Contract;
let escrowContract: ethers.Contract;

// Load contract ABIs and addresses
function loadContractInfo() {
  const deploymentsPath = path.join(__dirname, "..", "..", "deployments", "localhost.json");
  
  if (!fs.existsSync(deploymentsPath)) {
    console.warn("⚠️  Deployment file not found. Run 'npm run deploy' first.");
    return null;
  }

  const deployments = JSON.parse(fs.readFileSync(deploymentsPath, "utf8"));
  
  const propertyNFTArtifactPath = path.join(__dirname, "..", "..", "artifacts", "contracts", "FlatNFT.sol", "FlatNFT.json");
  const escrowArtifactPath = path.join(__dirname, "..", "..", "artifacts", "contracts", "PropertyEscrow.sol", "PropertyEscrow.json");
  
  const propertyNFTArtifact = JSON.parse(fs.readFileSync(propertyNFTArtifactPath, "utf8"));
  const escrowArtifact = JSON.parse(fs.readFileSync(escrowArtifactPath, "utf8"));

  return {
    propertyNFT: {
      address: deployments.contracts.FlatNFT,
      abi: propertyNFTArtifact.abi,
    },
    escrow: {
      address: deployments.contracts.PropertyEscrow,
      abi: escrowArtifact.abi,
    },
  };
}

export async function startBlockchainListener() {
  try {
    const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
    provider = new ethers.JsonRpcProvider(rpcUrl);

    // Test connection
    await provider.getNetwork();
    console.log("✅ Connected to blockchain");

    const contractInfo = loadContractInfo();
    if (!contractInfo) {
      console.warn("⚠️  Skipping blockchain listener setup");
      return;
    }

    // Initialize contracts
    propertyNFTContract = new ethers.Contract(
      contractInfo.propertyNFT.address,
      contractInfo.propertyNFT.abi,
      provider
    );

    escrowContract = new ethers.Contract(
      contractInfo.escrow.address,
      contractInfo.escrow.abi,
      provider
    );

    // Listen to PropertyMinted events
    propertyNFTContract.on("PropertyMinted", async (tokenId, owner, documentHash, propertyAddress, event) => {
      console.log(`📝 PropertyMinted event: Token ${tokenId}`);
      
      try {
        // Get full property details from contract
        const property = await propertyNFTContract.getProperty(tokenId);
        
        // Store in database
        propertyQueries.insert({
          tokenId: Number(tokenId),
          documentHash: property.documentHash,
          propertyAddress: property.propertyAddress,
          city: property.city,
          country: property.country,
          squareFeet: Number(property.squareFeet),
          propertyType: property.propertyType,
          ownerAddress: owner.toLowerCase(),
          originalOwner: property.originalOwner.toLowerCase(),
          societyId: property.societyId,
          isVerified: property.isVerified,
          mintedAt: Number(property.mintedAt),
        });

        // Record transaction
        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "PropertyMinted",
          tokenId: Number(tokenId),
          fromAddress: ethers.ZeroAddress,
          toAddress: owner.toLowerCase(),
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { documentHash, propertyAddress },
        });

        console.log(`✅ Property ${tokenId} indexed`);
      } catch (error) {
        console.error(`❌ Error indexing PropertyMinted event:`, error);
      }
    });

    // Listen to PropertyVerified events
    propertyNFTContract.on("PropertyVerified", async (tokenId, verifier, timestamp, event) => {
      console.log(`✅ PropertyVerified event: Token ${tokenId}`);
      
      try {
        propertyQueries.updateVerification(Number(tokenId), true);

        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "PropertyVerified",
          tokenId: Number(tokenId),
          fromAddress: verifier.toLowerCase(),
          toAddress: null,
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { verifier: verifier.toLowerCase() },
        });
      } catch (error) {
        console.error(`❌ Error indexing PropertyVerified event:`, error);
      }
    });

    // Listen to PropertyFrozen events
    propertyNFTContract.on("PropertyFrozen", async (tokenId, reason, event) => {
      console.log(`🔒 PropertyFrozen event: Token ${tokenId}`);
      
      try {
        propertyQueries.updateFrozen(Number(tokenId), true);

        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "PropertyFrozen",
          tokenId: Number(tokenId),
          fromAddress: null,
          toAddress: null,
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { reason },
        });
      } catch (error) {
        console.error(`❌ Error indexing PropertyFrozen event:`, error);
      }
    });

    // Listen to PropertyUnfrozen events
    propertyNFTContract.on("PropertyUnfrozen", async (tokenId, event) => {
      console.log(`🔓 PropertyUnfrozen event: Token ${tokenId}`);
      
      try {
        propertyQueries.updateFrozen(Number(tokenId), false);

        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "PropertyUnfrozen",
          tokenId: Number(tokenId),
          fromAddress: null,
          toAddress: null,
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: {},
        });
      } catch (error) {
        console.error(`❌ Error indexing PropertyUnfrozen event:`, error);
      }
    });

    // Listen to Transfer events (ownership changes)
    propertyNFTContract.on("Transfer", async (from, to, tokenId, event) => {
      // Skip minting events (from = 0x0)
      if (from === ethers.ZeroAddress) return;

      console.log(`🔄 Transfer event: Token ${tokenId} from ${from} to ${to}`);
      
      try {
        propertyQueries.updateOwner(Number(tokenId), to.toLowerCase());

        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "Transfer",
          tokenId: Number(tokenId),
          fromAddress: from.toLowerCase(),
          toAddress: to.toLowerCase(),
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: {},
        });
      } catch (error) {
        console.error(`❌ Error indexing Transfer event:`, error);
      }
    });

    // Listen to EscrowCreated events
    escrowContract.on("EscrowCreated", async (escrowId, seller, buyer, tokenId, price, event) => {
      console.log(`💼 EscrowCreated event: Escrow ${escrowId}`);
      
      try {
        const escrow = await escrowContract.getEscrow(escrowId);
        
        escrowQueries.insert({
          escrowId: Number(escrowId),
          sellerAddress: seller.toLowerCase(),
          buyerAddress: buyer.toLowerCase(),
          tokenId: Number(tokenId),
          price: price.toString(),
          status: "Active",
          createdAt: Number(escrow.createdAt),
          expiresAt: Number(escrow.expiresAt),
        });

        const block = await event.getBlock();
        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "EscrowCreated",
          tokenId: Number(tokenId),
          fromAddress: seller.toLowerCase(),
          toAddress: buyer.toLowerCase(),
          value: price.toString(),
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { escrowId: Number(escrowId) },
        });
      } catch (error) {
        console.error(`❌ Error indexing EscrowCreated event:`, error);
      }
    });

    // Listen to EscrowCompleted events
    escrowContract.on("EscrowCompleted", async (escrowId, seller, buyer, tokenId, event) => {
      console.log(`✅ EscrowCompleted event: Escrow ${escrowId}`);
      
      try {
        const block = await event.getBlock();
        escrowQueries.updateStatus(Number(escrowId), "Completed", block.timestamp);

        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "EscrowCompleted",
          tokenId: Number(tokenId),
          fromAddress: seller.toLowerCase(),
          toAddress: buyer.toLowerCase(),
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { escrowId: Number(escrowId) },
        });
      } catch (error) {
        console.error(`❌ Error indexing EscrowCompleted event:`, error);
      }
    });

    // Listen to EscrowCancelled events
    escrowContract.on("EscrowCancelled", async (escrowId, reason, event) => {
      console.log(`❌ EscrowCancelled event: Escrow ${escrowId}`);
      
      try {
        const block = await event.getBlock();
        escrowQueries.updateStatus(Number(escrowId), "Cancelled", block.timestamp);

        transactionQueries.insert({
          txHash: event.log.transactionHash,
          eventType: "EscrowCancelled",
          tokenId: null,
          fromAddress: null,
          toAddress: null,
          value: "0",
          blockNumber: event.log.blockNumber,
          timestamp: block.timestamp,
          data: { escrowId: Number(escrowId), reason },
        });
      } catch (error) {
        console.error(`❌ Error indexing EscrowCancelled event:`, error);
      }
    });

    console.log("✅ Blockchain event listeners active");
  } catch (error) {
    console.error("❌ Failed to start blockchain listener:", error);
    throw error;
  }
}

export function getProvider() {
  return provider;
}

export function getPropertyNFTContract() {
  return propertyNFTContract;
}

export function getEscrowContract() {
  return escrowContract;
}

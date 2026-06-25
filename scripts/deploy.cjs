const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting PropChain deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Deploy SocietyRegistry
  console.log("📄 Deploying SocietyRegistry...");
  const SocietyRegistry = await hre.ethers.getContractFactory("SocietyRegistry");
  const societyRegistry = await SocietyRegistry.deploy();
  await societyRegistry.waitForDeployment();
  const societyRegistryAddress = await societyRegistry.getAddress();
  console.log("✅ SocietyRegistry deployed to:", societyRegistryAddress);

  // Deploy FlatNFT
  console.log("\n📄 Deploying FlatNFT...");
  const FlatNFT = await hre.ethers.getContractFactory("FlatNFT");
  const flatNFT = await FlatNFT.deploy();
  await flatNFT.waitForDeployment();
  const flatNFTAddress = await flatNFT.getAddress();
  console.log("✅ FlatNFT deployed to:", flatNFTAddress);

  // Deploy PropertyEscrow
  console.log("\n📄 Deploying PropertyEscrow...");
  const PropertyEscrow = await hre.ethers.getContractFactory("PropertyEscrow");
  const escrow = await PropertyEscrow.deploy(deployer.address); // Platform fee recipient
  await escrow.waitForDeployment();
  const escrowAddress = await escrow.getAddress();
  console.log("✅ PropertyEscrow deployed to:", escrowAddress);

  // Save deployment addresses
  const deploymentInfo = {
    network: "localhost",
    chainId: 31337,
    deployer: deployer.address,
    contracts: {
      SocietyRegistry: societyRegistryAddress,
      FlatNFT: flatNFTAddress,
      PropertyEscrow: escrowAddress,
    },
    timestamp: new Date().toISOString(),
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentPath = path.join(deploymentsDir, "localhost.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\n💾 Deployment info saved to:", deploymentPath);

  // Update .env file
  const envPath = path.join(__dirname, "..", ".env");
  let envContent = "";
  
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, "utf8");
  }

  // Update or add contract addresses
  const updateEnvVar = (content, key, value) => {
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) {
      return content.replace(regex, `${key}=${value}`);
    } else {
      return content + `\n${key}=${value}`;
    }
  };

  envContent = updateEnvVar(envContent, "SOCIETY_REGISTRY_ADDRESS", societyRegistryAddress);
  envContent = updateEnvVar(envContent, "FLAT_NFT_ADDRESS", flatNFTAddress);
  envContent = updateEnvVar(envContent, "ESCROW_ADDRESS", escrowAddress);

  fs.writeFileSync(envPath, envContent);
  console.log("✅ .env file updated with contract addresses");

  // Update frontend contracts.ts file
  const contractsPath = path.join(__dirname, "..", "src", "lib", "contracts.ts");
  if (fs.existsSync(contractsPath)) {
    let contractsContent = fs.readFileSync(contractsPath, "utf8");
    
    // Update addresses using regex
    contractsContent = contractsContent.replace(
      /address: ['"]0x[a-fA-F0-9]{40}['"]/g,
      (match, offset) => {
        // Determine which contract based on position in file
        const beforeMatch = contractsContent.substring(0, offset);
        if (beforeMatch.includes("SocietyRegistry") && !beforeMatch.lastIndexOf("SocietyRegistry", offset - 100)) {
          return `address: '${societyRegistryAddress}'`;
        } else if (beforeMatch.includes("FlatNFT") && beforeMatch.lastIndexOf("FlatNFT") > beforeMatch.lastIndexOf("SocietyRegistry")) {
          return `address: '${flatNFTAddress}'`;
        } else if (beforeMatch.includes("PropertyEscrow")) {
          return `address: '${escrowAddress}'`;
        }
        return match;
      }
    );

    // Better approach: Replace specific lines
    contractsContent = contractsContent.replace(
      /(SocietyRegistry:\s*{\s*address:\s*)['"]0x[a-fA-F0-9]{40}['"]/,
      `$1'${societyRegistryAddress}'`
    );
    contractsContent = contractsContent.replace(
      /(FlatNFT:\s*{\s*address:\s*)['"]0x[a-fA-F0-9]{40}['"]/,
      `$1'${flatNFTAddress}'`
    );
    contractsContent = contractsContent.replace(
      /(PropertyEscrow:\s*{\s*address:\s*)['"]0x[a-fA-F0-9]{40}['"]/,
      `$1'${escrowAddress}'`
    );

    fs.writeFileSync(contractsPath, contractsContent);
    console.log("✅ Frontend contracts.ts updated with new addresses");
  }

  // Grant roles for testing
  console.log("\n🔐 Setting up roles...");
  
  // Grant INSPECTOR_ROLE to Account #1 (Inspector - Anil)
  const INSPECTOR_ROLE = await societyRegistry.INSPECTOR_ROLE();
  const inspectorAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; // Account #1
  await societyRegistry.grantRole(INSPECTOR_ROLE, inspectorAddress);
  console.log("✅ INSPECTOR_ROLE granted to:", inspectorAddress);

  // Grant MINTER_ROLE to deployer (Account #0 - Society Owner)
  const MINTER_ROLE = await flatNFT.MINTER_ROLE();
  await flatNFT.grantRole(MINTER_ROLE, deployer.address);
  console.log("✅ MINTER_ROLE granted to deployer (Society Owner)");
  
  // Also grant to inspector for flexibility
  await flatNFT.grantRole(MINTER_ROLE, inspectorAddress);
  console.log("✅ MINTER_ROLE granted to inspector");

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Summary:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("SocietyRegistry:", societyRegistryAddress);
  console.log("FlatNFT:        ", flatNFTAddress);
  console.log("PropertyEscrow: ", escrowAddress);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\n💡 Next steps:");
  console.log("1. Start the backend: npm run backend");
  console.log("2. Start the frontend: npm run dev");
  console.log("3. Connect MetaMask to localhost:8545");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

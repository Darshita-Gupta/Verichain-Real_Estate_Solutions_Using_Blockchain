# 🏠 PropChain - Blockchain Property Management System

![PropChain Logo](public/propchain-logo.png)

> Transform physical properties into secure digital assets with blockchain-powered verification and NFT tokenization.

---

## 🌟 Features

- **Society-Based Registration** - Register entire residential societies
- **Inspector Verification** - Government-approved inspectors verify societies
- **Batch NFT Minting** - Mint multiple property NFTs via CSV upload
- **Automated Workflow** - Auto-minting after inspector approval
- **NFT Marketplace** - Buy, sell, and resell property NFTs
- **Property Management** - List/unlist properties, manage prices
- **Secure Transactions** - Smart contract-based purchases
- **Ownership Tracking** - Blockchain-verified property ownership

---

## 🚀 Quick Start

### 1. Initial Setup (First Time Only)
```bash
# Install dependencies
npm install
```

See **SETUP_GUIDE.md** for detailed first-time setup including MetaMask configuration.

### 2. Daily Development (3 Terminals)

**Terminal 1 - Blockchain:**
```bash
npx hardhat node
```

**Terminal 2 - Deploy Contracts:**
```bash
npx hardhat run scripts/deploy.cjs --network localhost
```

**Terminal 3 - Frontend:**
```bash
npm run dev
```

Open `http://localhost:8080` in your browser.

See **DAILY_WORKFLOW.md** for complete step-by-step workflow.

---

## 📚 Documentation

- **SETUP_GUIDE.md** - Initial setup & MetaMask configuration
- **DAILY_WORKFLOW.md** - Daily development workflow & testing
- **FINAL_WORKFLOW.md** - Complete feature walkthrough
- **TESTING_GUIDE.md** - Testing procedures

---

## 🏗️ Architecture

### Smart Contracts
- **SocietyRegistry.sol** - Society registration & verification
- **FlatNFT.sol** - ERC-721 NFTs for individual properties
- **PropertyEscrow.sol** - Secure purchase escrow

### Frontend
- React 18 + TypeScript + Vite
- Ethers.js v6 for Web3 integration
- TailwindCSS + shadcn/ui components
- React Router for navigation

### Backend
- Express API server
- SQLite database
- Document hashing (SHA-256)
- Blockchain event listener

---

## 🎯 User Roles

### Society Owner
- Register societies with legal documents
- Upload CSV for batch minting
- Manage property listings
- View owned properties

### Inspector
- Verify registered societies
- Approve/reject society applications
- Government-authorized role

### Buyer
- Browse verified societies
- Purchase property NFTs
- Manage owned properties
- Resell properties

---

## 🛠️ Tech Stack

### Blockchain
- Hardhat - Development environment
- Ethers.js v6 - Ethereum library
- OpenZeppelin Contracts - Secure smart contracts
- Solidity ^0.8.20 - Smart contract language

### Frontend
- React 18 - UI framework
- TypeScript - Type safety
- Vite - Build tool
- TailwindCSS - Styling
- shadcn/ui - UI components
- Lucide React - Icons
- Sonner - Toast notifications
- @splinetool/react-spline - 3D graphics

### Backend
- Express - API server
- SQLite (better-sqlite3) - Database
- Multer - File uploads
- CORS - Cross-origin requests

---

## 📦 Key Dependencies

```json
{
  "ethers": "^6.15.0",
  "hardhat": "^2.19.4",
  "@openzeppelin/contracts": "^5.4.0",
  "react": "^18.3.1",
  "react-router-dom": "^6.30.1",
  "@tanstack/react-query": "^5.83.0",
  "tailwindcss": "^3.4.17",
  "@splinetool/react-spline": "^4.1.0"
}
```

---

## 🔧 Available Commands

### Development
```bash
npm run dev              # Start frontend
npm run chain            # Start blockchain
npm run deploy           # Deploy contracts
npm run backend          # Start API server
npm run start:all        # Start all services
```

### Building
```bash
npm run build            # Production build
npm run build:dev        # Development build
npm run preview          # Preview build
```

### Testing
```bash
npm run test:contracts   # Test smart contracts
npm run lint             # Lint code
```

### Blockchain
```bash
npm run compile          # Compile contracts
npm run deploy:reset     # Deploy with reset
```

---

## 🌐 Network Configuration

### Hardhat Localhost
- **RPC URL**: `http://127.0.0.1:8545`
- **Chain ID**: `31337`
- **Currency**: ETH

### Test Accounts
- **Account #1** (Society Owner): `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- **Account #5** (Inspector): `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- **Account #3** (Buyer): `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC`

---

## 📊 Workflow Overview

```
1. Society Owner registers society
   ↓
2. Inspector verifies society
   ↓
3. Society Owner uploads CSV with flat details
   ↓
4. System automatically mints NFTs for all flats
   ↓
5. Flats listed in marketplace
   ↓
6. Buyers purchase flats
   ↓
7. Ownership recorded on blockchain
   ↓
8. Owners can relist for resale
```

---

## 🎨 UI Features

- **3D Dashboard** - Interactive Spline 3D building model
- **Role Selection** - Clean vertical role cards
- **Marketplace** - Society cards with images and details
- **My Properties** - Personal property management
- **Batch Minting** - CSV upload with preview
- **Inspector Dashboard** - Streamlined verification interface

---

## 🐛 Troubleshooting

### Blockchain Connection Issues
```bash
# Ensure blockchain is running
npx hardhat node
```

### Contract Deployment Fails
```bash
# Recompile and redeploy
npx hardhat compile
npx hardhat run scripts/deploy.cjs --network localhost
```

### MetaMask Issues
- Check network: Chain ID 31337
- Reset account: Settings → Advanced → Reset Account
- Clear activity: Settings → Advanced → Clear activity tab data

### Frontend Issues
- Hard refresh: `Ctrl + Shift + R`
- Clear browser cache
- Check console for errors

---

## 📈 Project Status

✅ **Phase 1**: Infrastructure & Setup Complete
✅ **Phase 2**: Smart Contracts Deployed
✅ **Phase 3**: Society Workflow UI Complete
✅ **Phase 4**: Batch Minting System
✅ **Phase 5**: Marketplace & Purchase Flow
✅ **Phase 6**: Property Management
✅ **Phase 7**: Resale Functionality

---

## 🔒 Security Features

- **Role-Based Access Control** - OpenZeppelin AccessControl
- **Document Hashing** - SHA-256 verification
- **Smart Contract Escrow** - Secure transactions
- **Inspector Verification** - Trusted authority approval
- **Ownership Validation** - Blockchain-verified ownership

---

## 📝 Sample Data

### Sample CSV Format (sample-flats.csv)
```csv
Flat Number,Square Feet,Bedrooms,Bathrooms,Floor,Price (ETH)
101,1200,2,2,1,2.5
102,1500,3,2,1,3.2
103,1200,2,2,2,2.6
104,1500,3,2,2,3.3
105,1800,3,3,3,4.0
106,2000,4,3,3,4.5
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

Built with ❤️ by the PropChain team

---

## 📞 Support

For issues and questions:
- Check **DAILY_WORKFLOW.md** for common solutions
- Review **TESTING_GUIDE.md** for testing procedures
- Check GitHub Issues for known problems

---

**Ready to get started? Follow SETUP_GUIDE.md for initial setup!** 🚀

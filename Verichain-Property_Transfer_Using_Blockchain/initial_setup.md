# PropChain - Setup & Testing Guide

## Overview
PropChain is an AI-powered property tokenization platform that enables property owners to mint NFTs, create digital titles, and facilitate secure transactions on the blockchain.

## Features Implemented

### ✅ Phase 1 - MVP Features
- **Wallet Integration**: MetaMask wallet connection using ethers.js
- **Property Registration**: Manual input form to create property NFTs
- **User Dashboard**: View owned properties, portfolio value, and quick actions
- **Marketplace**: Browse tokenized properties (static for MVP)
- **Role-based Navigation**: Different views for connected/disconnected users

### 🔄 Workflow
1. **Connect Wallet** → Use MetaMask (or mock for testing)
2. **Register Property** → Input property details manually (no OCR)
3. **Mint NFT** → Create blockchain token for property
4. **View Dashboard** → Manage owned properties
5. **List/Transfer** → Future enhancement for marketplace transactions

## Setup Instructions

### Prerequisites
```bash
# Node.js 18+ and npm required
node --version
npm --version
```

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### MetaMask Setup (Optional)
For full wallet functionality:
1. Install [MetaMask browser extension](https://metamask.io/)
2. Create/import a wallet
3. Switch to a test network (Sepolia, Goerli, or localhost)
4. Get test ETH from faucet if needed

**Note**: The app will work without MetaMask - wallet functions are mocked for demo purposes.

## Testing the MVP

### 1. Wallet Connection
- Click "Connect Wallet" in navigation
- If MetaMask is installed, it will prompt for connection
- Without MetaMask, you'll see an install prompt (functions still work as mocks)

### 2. Property Registration Flow
1. Connect wallet first
2. Navigate to Dashboard
3. Click "Register New Property"
4. Fill in property details:
   - **Required**: Title, Address, City, Country, Price
   - **Optional**: Unit number, square feet, bedrooms, bathrooms, year built
5. Click "Register & Mint NFT"
6. Transaction simulated (2 second delay)
7. Redirected to dashboard with new property

### 3. Dashboard Features
- **Stats Cards**: Wallet balance, property count, portfolio value
- **Owned Properties**: View all minted NFTs
- **Quick Actions**: Register new property or browse marketplace

### 4. Navigation
- **Not Connected**: See marketplace, features, landing page
- **Connected**: Access dashboard, register properties, view owned assets

## Architecture

### Key Components
```
src/
├── contexts/
│   └── WalletContext.tsx       # Web3 wallet state management
├── pages/
│   ├── Index.tsx               # Landing page
│   ├── Dashboard.tsx           # User property dashboard
│   └── RegisterProperty.tsx    # Property registration form
├── components/
│   ├── Navigation.tsx          # Wallet-aware navigation
│   ├── PropertyCard.tsx        # Property NFT display
│   └── ...                     # UI components
└── types/
    └── property.ts             # Property data models
```

### Mock Smart Contract Functions
Located in `WalletContext.tsx`:
- `mintPropertyNFT()` - Simulates NFT minting (2s delay)
- `transferProperty()` - Simulates ownership transfer
- `listProperty()` - Simulates marketplace listing
- `purchaseProperty()` - Simulates property purchase

## Future Enhancements (Phase 2+)

### Not Implemented Yet
- ❌ OCR/AI document parsing
- ❌ KYC verification
- ❌ Actual smart contract deployment
- ❌ Real blockchain transactions
- ❌ Fractional ownership minting
- ❌ Property purchase escrow
- ❌ Regulator approval workflow
- ❌ IPFS document storage

### Planned Features
1. **Smart Contracts**: Deploy actual ERC-721 contracts for property NFTs
2. **Document Upload**: Add file upload with IPFS storage
3. **AI Verification**: Integrate AI for document validation
4. **Fractional Tokens**: ERC-1155 for fractional ownership
5. **Escrow System**: Smart contract escrow for purchases
6. **Compliance Portal**: Regulator dashboard for approvals

## Technical Stack
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Web3**: ethers.js v6
- **State**: React Context API
- **Routing**: React Router v6

## Environment Variables
None required for MVP - all functionality is mocked.

For production deployment:
```env
# Future: Add your own values
VITE_CONTRACT_ADDRESS=0x...
VITE_RPC_URL=https://...
VITE_CHAIN_ID=1
```

## Troubleshooting

### MetaMask Not Detected
- Ensure MetaMask is installed
- Refresh the page after installation
- Check browser console for errors

### Wallet Connection Fails
- App works without MetaMask (mocked functions)
- Make sure MetaMask is unlocked
- Try switching networks in MetaMask

### Property Registration Issues
- Ensure wallet is connected first
- All required fields must be filled
- Check browser console for errors

## Demo Limitations
This is an MVP for demonstration and validation:
- No real blockchain transactions (gas fees would be required)
- Property data stored in component state (not persistent)
- Images are generated placeholders
- Smart contracts are mocked

## Contact & Support
For questions or issues, refer to the PRD or project documentation.

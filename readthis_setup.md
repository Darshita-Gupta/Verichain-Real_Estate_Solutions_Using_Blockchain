🚀 Complete Setup Instructions

📌 PORTS:
- Frontend: http://localhost:8080
- Backend: http://localhost:3001
- Blockchain: http://localhost:8545

═══════════════════════════════════════

Terminal 1 - Start Local Blockchain
npx hardhat node

Terminal 2 - Deploy Contracts (after Terminal 1 starts)
npx hardhat run scripts/deploy.cjs --network localhost

Terminal 3 - Start Backend Server
npm run backend

Terminal 4 - Start Frontend
npm run dev

═══════════════════════════════════════

⚠️ IMPORTANT: Reset MetaMask after deploying contracts!
MetaMask → Settings → Advanced → Clear activity tab data

═══════════════════════════════════════

✅ VERIFY:
1. Backend: http://localhost:3001/health
2. Frontend: http://localhost:8080
3. Check browser console (F12) for errors

═══════════════════════════════════════

📖 Full guide: See COMPLETE_SETUP.md
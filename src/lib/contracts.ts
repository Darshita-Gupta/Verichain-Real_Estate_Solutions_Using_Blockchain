// Contract addresses and ABIs
import SocietyRegistryABI from '../../artifacts/contracts/SocietyRegistry.sol/SocietyRegistry.json';
import FlatNFTABI from '../../artifacts/contracts/FlatNFT.sol/FlatNFT.json';
import PropertyEscrowABI from '../../artifacts/contracts/PropertyEscrow.sol/PropertyEscrow.json';

export const CONTRACTS = {
  SocietyRegistry: {
    address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    abi: SocietyRegistryABI.abi,
  },
  FlatNFT: {
    address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    abi: FlatNFTABI.abi,
  },
  PropertyEscrow: {
    address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
    abi: PropertyEscrowABI.abi,
  },
};

export const CHAIN_ID = 31337; // Localhost
export const RPC_URL = 'http://127.0.0.1:8545';

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { BrowserProvider, Contract, parseEther, formatEther, JsonRpcSigner } from "ethers";
import { toast } from "sonner";

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  balance: string;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  mintPropertyNFT: (propertyData: any) => Promise<string>;
  transferProperty: (tokenId: string, toAddress: string) => Promise<void>;
  listProperty: (tokenId: string, price: string) => Promise<void>;
  purchaseProperty: (tokenId: string, price: string) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>("0");
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [signer, setSigner] = useState<JsonRpcSigner | null>(null);

  const isConnected = !!address;

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === "undefined") {
        toast.error("Please install MetaMask to use this dApp");
        return;
      }

      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        setProvider(browserProvider);
        
        const walletSigner = await browserProvider.getSigner();
        setSigner(walletSigner);
        
        const balance = await browserProvider.getBalance(accounts[0]);
        setBalance(formatEther(balance));
        
        toast.success("Wallet connected successfully!");
      }
    } catch (error: any) {
      console.error("Error connecting wallet:", error);
      toast.error(error.message || "Failed to connect wallet");
    }
  };

  const disconnectWallet = () => {
    setAddress(null);
    setBalance("0");
    setProvider(null);
    setSigner(null);
    toast.success("Wallet disconnected");
  };

  // Mock smart contract functions for MVP
  const mintPropertyNFT = async (propertyData: any): Promise<string> => {
    if (!provider || !address) throw new Error("Wallet not connected");
    
    try {
      // Simulate transaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate mock token ID
      const tokenId = `PROP-${Date.now()}`;
      
      toast.success("Property NFT minted successfully!");
      return tokenId;
    } catch (error: any) {
      toast.error("Failed to mint NFT");
      throw error;
    }
  };

  const transferProperty = async (tokenId: string, toAddress: string) => {
    if (!provider || !address) throw new Error("Wallet not connected");
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success("Property transferred successfully!");
    } catch (error: any) {
      toast.error("Transfer failed");
      throw error;
    }
  };

  const listProperty = async (tokenId: string, price: string) => {
    if (!provider || !address) throw new Error("Wallet not connected");
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success("Property listed on marketplace!");
    } catch (error: any) {
      toast.error("Failed to list property");
      throw error;
    }
  };

  const purchaseProperty = async (tokenId: string, price: string) => {
    if (!provider || !address) throw new Error("Wallet not connected");
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      toast.success("Property purchased successfully!");
    } catch (error: any) {
      toast.error("Purchase failed");
      throw error;
    }
  };

  useEffect(() => {
    if (typeof window.ethereum !== "undefined") {
      window.ethereum.on("accountsChanged", async (accounts: string[]) => {
        if (accounts.length > 0) {
          setAddress(accounts[0]);
          // Update signer when account changes
          if (provider) {
            const newSigner = await provider.getSigner();
            setSigner(newSigner);
            const balance = await provider.getBalance(accounts[0]);
            setBalance(formatEther(balance));
          }
        } else {
          disconnectWallet();
        }
      });

      window.ethereum.on("chainChanged", () => {
        window.location.reload();
      });
    }
  }, [provider]);

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected,
        balance,
        provider,
        signer,
        connectWallet,
        disconnectWallet,
        mintPropertyNFT,
        transferProperty,
        listProperty,
        purchaseProperty,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

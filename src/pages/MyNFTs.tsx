import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Home, Loader2, Edit, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

interface NFT {
  tokenId: number;
  societyId: number;
  societyName: string;
  flatNumber: string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  floor: string;
  price: string;
  isListed: boolean;
}

export default function MyNFTs() {
  const navigate = useNavigate();
  const { address, signer } = useWallet();
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNFT, setEditingNFT] = useState<number | null>(null);
  const [newPrice, setNewPrice] = useState("");

  useEffect(() => {
    if (address && signer) {
      loadMyNFTs();
    } else {
      setLoading(false);
    }
  }, [address, signer]);

  const loadMyNFTs = async () => {
    try {
      if (!signer || !address) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const societyRegistryContract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      const myNFTs: NFT[] = [];
      
      // Get total supply
      const totalSupply = await flatNFTContract.totalSupply();
      console.log("Total NFTs minted:", Number(totalSupply));

      // Check each NFT to see if we own it
      for (let i = 0; i < Number(totalSupply); i++) {
        try {
          const owner = await flatNFTContract.ownerOf(i);
          
          if (owner.toLowerCase() === address.toLowerCase()) {
            const flat = await flatNFTContract.getFlat(i);
            const societyId = Number(flat.societyId);
            
            // Get society name
            let societyName = `Society #${societyId}`;
            try {
              const society = await societyRegistryContract.getSociety(societyId);
              societyName = society.name;
            } catch (error) {
              console.log(`Could not load society ${societyId}`);
            }
            
            myNFTs.push({
              tokenId: i,
              societyId: societyId,
              societyName: societyName,
              flatNumber: flat.flatNumber,
              squareFeet: Number(flat.squareFeet),
              bedrooms: Number(flat.bedrooms),
              bathrooms: Number(flat.bathrooms),
              floor: flat.floor,
              price: ethers.formatEther(flat.price),
              isListed: flat.isListed,
            });
          }
        } catch (error) {
          // NFT doesn't exist or error reading it
          console.log(`Error loading NFT ${i}:`, error);
        }
      }

      console.log("My NFTs:", myNFTs);
      setNfts(myNFTs);
    } catch (error) {
      console.error("Error loading NFTs:", error);
      toast.error("Failed to load your NFTs");
    } finally {
      setLoading(false);
    }
  };

  const handleListNFT = async (tokenId: number, price: string) => {
    try {
      if (!signer) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const priceInWei = ethers.parseEther(price);
      const tx = await flatNFTContract.listFlat(tokenId, priceInWei);
      
      toast.info("Listing NFT...");
      await tx.wait();
      
      toast.success("NFT listed for sale!");
      setEditingNFT(null);
      loadMyNFTs();
    } catch (error: any) {
      console.error("Error listing NFT:", error);
      toast.error(error.message || "Failed to list NFT");
    }
  };

  const handleUnlistNFT = async (tokenId: number) => {
    try {
      if (!signer) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const tx = await flatNFTContract.unlistFlat(tokenId);
      
      toast.info("Unlisting NFT...");
      await tx.wait();
      
      toast.success("NFT removed from sale!");
      loadMyNFTs();
    } catch (error: any) {
      console.error("Error unlisting NFT:", error);
      toast.error(error.message || "Failed to unlist NFT");
    }
  };

  if (!address) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Please Connect Your Wallet</h2>
          <p className="text-muted-foreground">Connect your MetaMask wallet to view your NFTs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Property NFTs</h1>
          <p className="text-muted-foreground">
            Manage your owned properties and listings
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your NFTs...</p>
          </div>
        ) : nfts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Home className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No NFTs Yet</h3>
              <p className="text-muted-foreground mb-4">
                You don't own any property NFTs yet
              </p>
              <Button onClick={() => navigate("/marketplace")}>
                Browse Marketplace
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nfts.map((nft) => (
              <Card key={nft.tokenId} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Home className="h-8 w-8 text-primary" />
                    <div className="flex gap-2">
                      {nft.isListed && (
                        <Badge className="bg-green-500">Listed</Badge>
                      )}
                      {!nft.isListed && (
                        <Badge variant="outline">Not Listed</Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle>Flat {nft.flatNumber}</CardTitle>
                  <CardDescription>
                    {nft.societyName} | Token ID: #{nft.tokenId}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Size:</span>
                        <span className="ml-2 font-medium">{nft.squareFeet} sq ft</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Floor:</span>
                        <span className="ml-2 font-medium">{nft.floor}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Bedrooms:</span>
                        <span className="ml-2 font-medium">{nft.bedrooms}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Bathrooms:</span>
                        <span className="ml-2 font-medium">{nft.bathrooms}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="text-2xl font-bold text-primary mb-3">
                        {nft.price} ETH
                      </div>

                      {editingNFT === nft.tokenId ? (
                        <div className="space-y-2">
                          <Label>New Price (ETH)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={newPrice}
                            onChange={(e) => setNewPrice(e.target.value)}
                            placeholder="Enter price in ETH"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleListNFT(nft.tokenId, newPrice)}
                              disabled={!newPrice || parseFloat(newPrice) <= 0}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingNFT(null);
                                setNewPrice("");
                              }}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {nft.isListed && (
                            <Button
                              className="w-full"
                              variant="outline"
                              onClick={() => handleUnlistNFT(nft.tokenId)}
                            >
                              Remove from Sale
                            </Button>
                          )}
                          {!nft.isListed && (
                            <Button
                              className="w-full"
                              onClick={() => {
                                setEditingNFT(nft.tokenId);
                                setNewPrice(nft.price);
                              }}
                            >
                              List for Sale
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

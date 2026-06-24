import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, Bed, Bath, Maximize, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

interface Flat {
  tokenId: number;
  societyId: number;
  flatNumber: string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  floor: string;
  price: number;
  isListed: boolean;
  owner: string;
}

export default function SocietyFlats() {
  const navigate = useNavigate();
  const { societyId } = useParams();
  const { address, signer } = useWallet();
  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<number | null>(null);

  useEffect(() => {
    if (signer && societyId) {
      loadFlats();
    }
  }, [signer, societyId]);

  const loadFlats = async () => {
    try {
      const contract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const flatIds = await contract.getSocietyFlats(parseInt(societyId!));
      const flatsData = await Promise.all(
        flatIds.map(async (id: bigint) => {
          const flat = await contract.getFlat(id);
          return {
            tokenId: Number(id),
            societyId: Number(flat.societyId),
            flatNumber: flat.flatNumber,
            squareFeet: Number(flat.squareFeet),
            bedrooms: Number(flat.bedrooms),
            bathrooms: Number(flat.bathrooms),
            floor: flat.floor,
            price: Number(ethers.formatEther(flat.price)),
            isListed: flat.isListed,
            owner: await contract.ownerOf(id),
          };
        })
      );

      setFlats(flatsData);
    } catch (error) {
      console.error("Error loading flats:", error);
      toast.error("Failed to load flats");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (flat: Flat) => {
    if (!address || !signer) {
      toast.error("Please connect your wallet");
      return;
    }

    setPurchasing(flat.tokenId);

    try {
      const nftContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const priceInWei = ethers.parseEther(flat.price.toString());
      
      toast.info("Processing purchase...");
      
      // Call purchaseFlat function - handles NFT transfer and payment in one transaction
      const tx = await nftContract.purchaseFlat(flat.tokenId, {
        value: priceInWei
      });
      
      await tx.wait();

      toast.success("Purchase successful! NFT transferred to your wallet.");
      loadFlats(); // Reload flats
    } catch (error: any) {
      console.error("Error purchasing flat:", error);
      toast.error(error.message || "Failed to purchase flat");
    } finally {
      setPurchasing(null);
    }
  };

  // Placeholder images for flats
  const getFlatImage = (index: number) => {
    const images = [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=600&h=400&fit=crop",
    ];
    return images[index % images.length];
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <Button
          variant="ghost"
          onClick={() => navigate("/marketplace")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Marketplace
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Available Flats</h1>
          <p className="text-muted-foreground">
            Society ID: {societyId}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading flats...</p>
          </div>
        ) : flats.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Home className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Flats Available</h3>
              <p className="text-muted-foreground">
                No flats have been minted for this society yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flats.map((flat, index) => (
              <Card key={flat.tokenId} className="overflow-hidden">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={getFlatImage(index)}
                    alt={`Flat ${flat.flatNumber}`}
                    className="w-full h-full object-cover"
                  />
                  {flat.owner.toLowerCase() === address?.toLowerCase() ? (
                    <Badge className="absolute top-4 right-4 bg-blue-500">
                      You Own This
                    </Badge>
                  ) : flat.isListed ? (
                    <Badge className="absolute top-4 right-4 bg-green-500">
                      For Sale
                    </Badge>
                  ) : (
                    <Badge className="absolute top-4 right-4 bg-gray-500">
                      Not Listed
                    </Badge>
                  )}
                </div>
                <CardHeader>
                  <CardTitle>Flat {flat.flatNumber}</CardTitle>
                  <CardDescription>Floor {flat.floor}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Maximize className="h-4 w-4 text-muted-foreground" />
                      <span>{flat.squareFeet} sqft</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4 text-muted-foreground" />
                      <span>{flat.bedrooms} beds</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Bath className="h-4 w-4 text-muted-foreground" />
                      <span>{flat.bathrooms} baths</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-muted-foreground">Price</span>
                      <span className="text-2xl font-bold">{flat.price} ETH</span>
                    </div>

                    {flat.isListed && flat.owner.toLowerCase() !== address?.toLowerCase() ? (
                      <Button 
                        className="w-full" 
                        onClick={() => handlePurchase(flat)}
                        disabled={purchasing === flat.tokenId}
                      >
                        {purchasing === flat.tokenId ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Purchasing...
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            Buy Now
                          </>
                        )}
                      </Button>
                    ) : flat.owner.toLowerCase() === address?.toLowerCase() ? (
                      <Button className="w-full" variant="outline" disabled>
                        You Own This
                      </Button>
                    ) : (
                      <Button className="w-full" disabled>
                        Not Available
                      </Button>
                    )}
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

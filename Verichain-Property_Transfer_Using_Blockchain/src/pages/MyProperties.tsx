import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Loader2, Home, Bed, Bath, Maximize } from "lucide-react";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";
import { toast } from "sonner";

interface Property {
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

export default function MyProperties() {
  const navigate = useNavigate();
  const { address, signer } = useWallet();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (address && signer) {
      loadMyProperties();
    } else {
      setLoading(false);
    }
  }, [address, signer]);

  const loadMyProperties = async () => {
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

      const myProperties: Property[] = [];

      // Check first 100 token IDs (adjust as needed)
      for (let i = 0; i < 100; i++) {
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

            myProperties.push({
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
          // Token doesn't exist, stop checking
          break;
        }
      }

      console.log("My properties:", myProperties);
      setProperties(myProperties);
    } catch (error) {
      console.error("Error loading properties:", error);
      toast.error("Failed to load your properties");
    } finally {
      setLoading(false);
    }
  };

  const handleListProperty = async (tokenId: number, price: string) => {
    try {
      if (!signer) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const priceInWei = ethers.parseEther(price);
      const tx = await flatNFTContract.listFlat(tokenId, priceInWei);
      
      toast.info("Listing property...");
      await tx.wait();
      
      toast.success("Property listed successfully!");
      loadMyProperties();
    } catch (error: any) {
      console.error("Error listing property:", error);
      toast.error(error.message || "Failed to list property");
    }
  };

  const handleUnlistProperty = async (tokenId: number) => {
    try {
      if (!signer) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      const tx = await flatNFTContract.unlistFlat(tokenId);
      
      toast.info("Unlisting property...");
      await tx.wait();
      
      toast.success("Property unlisted successfully!");
      loadMyProperties();
    } catch (error: any) {
      console.error("Error unlisting property:", error);
      toast.error(error.message || "Failed to unlist property");
    }
  };

  const getFlatImage = (index: number) => {
    const images = [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=600&h=400&fit=crop",
    ];
    return images[index % images.length];
  };

  if (!address) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 pt-24 pb-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Please Connect Your Wallet</h2>
          <p className="text-muted-foreground">Connect your wallet to view your properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Properties</h1>
            <p className="text-muted-foreground">
              View and manage your owned properties
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate('/marketplace')}>
            Browse Marketplace
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Home className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Properties Found</h3>
              <p className="text-muted-foreground mb-4">
                You don't own any properties yet
              </p>
              <Button onClick={() => navigate('/marketplace')}>
                Browse Marketplace
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property, index) => (
              <Card key={property.tokenId} className="overflow-hidden">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={getFlatImage(index)}
                    alt={`Flat ${property.flatNumber}`}
                    className="w-full h-full object-cover"
                  />
                  {property.isListed ? (
                    <Badge className="absolute top-4 right-4 bg-green-500">
                      Listed for Sale
                    </Badge>
                  ) : (
                    <Badge className="absolute top-4 right-4 bg-blue-500">
                      Owned
                    </Badge>
                  )}
                </div>
                <CardHeader>
                  <CardTitle>Flat {property.flatNumber}</CardTitle>
                  <CardDescription>
                    {property.societyName} • Floor {property.floor}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Maximize className="h-4 w-4 text-muted-foreground" />
                      <span>{property.squareFeet} sqft</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4 text-muted-foreground" />
                      <span>{property.bedrooms} beds</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Bath className="h-4 w-4 text-muted-foreground" />
                      <span>{property.bathrooms} baths</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-muted-foreground">Price</span>
                      <span className="text-2xl font-bold">{property.price} ETH</span>
                    </div>

                    {property.isListed ? (
                      <Button 
                        className="w-full" 
                        variant="outline"
                        onClick={() => handleUnlistProperty(property.tokenId)}
                      >
                        Remove from Sale
                      </Button>
                    ) : (
                      <Button 
                        className="w-full"
                        onClick={() => {
                          const newPrice = prompt("Enter new price in ETH:", property.price);
                          if (newPrice) {
                            handleListProperty(property.tokenId, newPrice);
                          }
                        }}
                      >
                        List for Sale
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

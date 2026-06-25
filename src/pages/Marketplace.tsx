import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Home, Loader2 } from "lucide-react";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

interface Society {
  societyId: number;
  name: string;
  location: string;
  city: string;
  totalFlats: number;
  status: number;
}

export default function Marketplace() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const showOnlyOwned = searchParams.get('owned') === 'true';
  const { address, signer } = useWallet();
  const [societies, setSocieties] = useState<Society[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (signer) {
      loadVerifiedSocieties();
    } else {
      setLoading(false);
    }
  }, [signer]);

  const loadVerifiedSocieties = async () => {
    try {
      if (!signer) {
        setLoading(false);
        return;
      }

      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      const verifiedSocieties: Society[] = [];
      
      // Load societies (check first 10 IDs for demo)
      for (let i = 0; i < 10; i++) {
        try {
          const society = await contract.getSociety(i);
          console.log(`Society ${i}:`, society);
          if (Number(society.status) === 1) { // Verified
            verifiedSocieties.push({
              societyId: i,
              name: society.name,
              location: society.location,
              city: society.city,
              totalFlats: Number(society.totalFlats),
              status: Number(society.status),
            });
          }
        } catch (error: any) {
          // Society doesn't exist, stop checking
          console.log(`No more societies after ID ${i - 1}`);
          break;
        }
      }

      console.log("Verified societies:", verifiedSocieties);
      setSocieties(verifiedSocieties);
    } catch (error) {
      console.error("Error loading societies:", error);
    } finally {
      setLoading(false);
    }
  };

  // Placeholder images for Indian societies
  const getPlaceholderImage = (index: number) => {
    const images = [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop", // Modern apartment
      "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=600&h=400&fit=crop", // Residential complex
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&h=400&fit=crop", // High-rise building
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop", // Luxury apartments
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop", // Gated community
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&h=400&fit=crop", // Modern housing
    ];
    return images[index % images.length];
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{showOnlyOwned ? 'My Properties' : 'Property Marketplace'}</h1>
          <p className="text-muted-foreground">
            {showOnlyOwned ? 'View and manage your owned properties' : 'Browse verified societies and purchase flats'}
          </p>
          {showOnlyOwned && (
            <Button variant="outline" className="mt-4" onClick={() => navigate('/marketplace')}>
              View All Properties
            </Button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading verified societies...</p>
          </div>
        ) : societies.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Societies Available</h3>
              <p className="text-muted-foreground">
                No verified societies with flats for sale yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {societies.map((society, index) => (
              <Card 
                key={society.societyId} 
                className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
                onClick={() => navigate(`/society/${society.societyId}/flats`)}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={getPlaceholderImage(index)}
                    alt={society.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-4 right-4 bg-green-500">
                    Verified
                  </Badge>
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Building2 className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle>{society.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {society.location}, {society.city}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total Flats:</span>
                      <span className="font-medium">{society.totalFlats}</span>
                    </div>
                    <Button className="w-full mt-4">
                      <Home className="mr-2 h-4 w-4" />
                      View Available Flats
                    </Button>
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

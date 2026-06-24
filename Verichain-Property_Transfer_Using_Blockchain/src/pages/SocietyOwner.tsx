import { useState, useEffect } from "react";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Building2, FileCheck, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

interface Society {
  societyId: number;
  name: string;
  location: string;
  city: string;
  totalFlats: number;
  status: number; // 0: Pending, 1: Verified, 2: Rejected
  owner: string;
  createdAt: number;
}

export default function SocietyOwner() {
  const { address, signer } = useWallet();
  const navigate = useNavigate();
  const [societies, setSocieties] = useState<Society[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (address && signer) {
      loadSocieties();
    } else if (address && !signer) {
      // Wait for signer to be available
      setLoading(true);
    } else {
      // Not connected
      setLoading(false);
    }
  }, [address, signer]);

  const loadSocieties = async () => {
    try {
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      const societyIds = await contract.getOwnerSocieties(address);
      const societiesData = await Promise.all(
        societyIds.map(async (id: bigint) => {
          const society = await contract.getSociety(id);
          return {
            societyId: Number(id),
            name: society.name,
            location: society.location,
            city: society.city,
            totalFlats: Number(society.totalFlats),
            status: Number(society.status),
            owner: society.owner,
            createdAt: Number(society.createdAt),
          };
        })
      );

      setSocieties(societiesData);
    } catch (error) {
      console.error("Error loading societies:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return <Badge variant="secondary">Pending Verification</Badge>;
      case 1:
        return <Badge variant="default" className="bg-green-500">Verified</Badge>;
      case 2:
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  if (!address) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Please Connect Your Wallet</h2>
        <p className="text-muted-foreground">Connect your MetaMask wallet to continue</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Society Owner Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your societies and mint flats
            </p>
          </div>
          <Button onClick={() => navigate("/register-society")} size="lg">
            <Plus className="mr-2 h-5 w-5" />
            Register New Society
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading societies...</p>
          </div>
        ) : societies.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Societies Yet</h3>
              <p className="text-muted-foreground mb-6">
                Register your first society to start minting flats
              </p>
              <Button onClick={() => navigate("/register-society")}>
                <Plus className="mr-2 h-4 w-4" />
                Register Society
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {societies.map((society) => (
              <Card key={society.societyId} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Building2 className="h-8 w-8 text-primary" />
                    {getStatusBadge(society.status)}
                  </div>
                  <CardTitle>{society.name}</CardTitle>
                  <CardDescription>
                    {society.location}, {society.city}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total Flats:</span>
                      <span className="font-medium">{society.totalFlats}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Society ID:</span>
                      <span className="font-mono text-xs">{society.societyId}</span>
                    </div>

                    {society.status === 1 && (
                      <div className="pt-3 space-y-2">
                        <Button
                          className="w-full"
                          onClick={() => navigate(`/batch-mint/${society.societyId}`)}
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          Batch Mint Flats
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => navigate(`/society/${society.societyId}`)}
                        >
                          <FileCheck className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                      </div>
                    )}

                    {society.status === 0 && (
                      <div className="pt-3">
                        <p className="text-sm text-muted-foreground text-center">
                          Waiting for inspector verification
                        </p>
                      </div>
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

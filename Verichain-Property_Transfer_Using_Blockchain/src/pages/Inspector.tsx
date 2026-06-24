import { useState, useEffect } from "react";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Building2, CheckCircle, XCircle, Loader2, FileText, Download, Eye } from "lucide-react";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";
import { toast } from "sonner";

interface Society {
  societyId: number;
  name: string;
  location: string;
  city: string;
  totalFlats: number;
  status: number;
  owner: string;
  documentHash: string;
  documents?: SocietyDocument[];
}

interface SocietyDocument {
  id: number;
  society_id: number;
  document_hash: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  uploaded_by: string;
  uploaded_at: number;
}

export default function Inspector() {
  const { address, signer } = useWallet();
  const [pendingSocieties, setPendingSocieties] = useState<Society[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (address && signer) {
      loadPendingItems();
    } else if (address && !signer) {
      // Wait for signer
      setLoading(true);
    } else {
      // Not connected
      setLoading(false);
    }
  }, [address, signer]);

  const loadPendingItems = async () => {
    try {
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      // Load all societies and filter pending ones
      // Note: In production, you'd want an event-based approach or backend indexing
      const societies: Society[] = [];

      // For demo, we'll check first 10 society IDs
      for (let i = 0; i < 10; i++) {
        try {
          const society = await contract.getSociety(i);
          console.log(`Inspector checking society ${i}:`, society);
          
          if (Number(society.status) === 0) { // Pending
            // Fetch documents from backend
            let documents: SocietyDocument[] = [];
            try {
              console.log(`Fetching documents for society ${i}...`);
              const docsResponse = await fetch(`http://localhost:3001/api/society-documents/society/${i}`);
              const docsResult = await docsResponse.json();
              console.log(`Documents response for society ${i}:`, docsResult);
              if (docsResult.success) {
                documents = docsResult.data;
                console.log(`Found ${documents.length} documents for society ${i}`);
              } else {
                console.warn(`No documents found for society ${i}:`, docsResult.error);
              }
            } catch (error) {
              console.error(`Error fetching documents for society ${i}:`, error);
            }

            societies.push({
              societyId: i,
              name: society.name,
              location: society.location,
              city: society.city,
              totalFlats: Number(society.totalFlats),
              status: Number(society.status),
              owner: society.owner,
              documentHash: society.documentHash,
              documents,
            });
          }
        } catch (error) {
          // Society doesn't exist, stop checking
          console.log(`No more societies after ID ${i - 1}`);
          break;
        }
      }

      setPendingSocieties(societies);
    } catch (error) {
      console.error("Error loading pending items:", error);
    } finally {
      setLoading(false);
    }
  };

  const verifySociety = async (societyId: number) => {
    setActionLoading(`society-${societyId}`);
    try {
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      const tx = await contract.verifySociety(societyId);
      toast.info("Transaction submitted. Waiting for confirmation...");
      await tx.wait();

      toast.success("Society verified successfully!");
      loadPendingItems();
    } catch (error: any) {
      console.error("Error verifying society:", error);
      toast.error(error.message || "Failed to verify society");
    } finally {
      setActionLoading(null);
    }
  };

  const rejectSociety = async (societyId: number) => {
    setActionLoading(`reject-${societyId}`);
    try {
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      const tx = await contract.rejectSociety(societyId, "Documents incomplete or invalid");
      toast.info("Transaction submitted. Waiting for confirmation...");
      await tx.wait();

      toast.success("Society rejected");
      loadPendingItems();
    } catch (error: any) {
      console.error("Error rejecting society:", error);
      toast.error(error.message || "Failed to reject society");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadDocument = (documentHash: string) => {
    window.open(`http://localhost:3001/api/society-documents/download/${documentHash}`, '_blank');
  };

  const handleViewDocument = (documentHash: string) => {
    window.open(`http://localhost:3001/api/society-documents/view/${documentHash}`, '_blank');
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
        <div className="flex items-center mb-8">
          <ShieldCheck className="h-10 w-10 text-green-500 mr-4" />
          <div>
            <h1 className="text-3xl font-bold mb-2">Inspector Dashboard</h1>
            <p className="text-muted-foreground">
              Verify societies for property registration
            </p>
          </div>
        </div>

        <div className="space-y-6">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading pending societies...</p>
              </div>
            ) : pendingSocieties.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Building2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Pending Societies</h3>
                  <p className="text-muted-foreground">
                    All societies have been reviewed
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {pendingSocieties.map((society) => (
                  <Card key={society.societyId}>
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Building2 className="h-8 w-8 text-primary" />
                        <Badge variant="secondary">Pending Verification</Badge>
                      </div>
                      <CardTitle>{society.name}</CardTitle>
                      <CardDescription>
                        {society.location}, {society.city}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Flats:</span>
                          <span className="font-medium">{society.totalFlats}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Owner:</span>
                          <span className="font-mono text-xs">
                            {society.owner.slice(0, 6)}...{society.owner.slice(-4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Document Hash:</span>
                          <span className="font-mono text-xs">
                            {society.documentHash.slice(0, 8)}...
                          </span>
                        </div>
                      </div>

                      {/* Documents Section */}
                      <div className="pt-4 border-t">
                        <div className="flex items-center gap-2 mb-3">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-sm font-semibold">Uploaded Documents</span>
                        </div>
                        {society.documents && society.documents.length > 0 ? (
                          <div className="space-y-2">
                            {society.documents.map((doc) => (
                              <div key={doc.id} className="flex items-center justify-between p-2 bg-muted rounded-md">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{doc.file_name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {(doc.file_size / 1024).toFixed(2)} KB
                                  </p>
                                </div>
                                <div className="flex gap-1 ml-2">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleViewDocument(doc.document_hash)}
                                    title="View Document"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDownloadDocument(doc.document_hash)}
                                    title="Download Document"
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 bg-muted rounded-md">
                            <p className="text-sm text-muted-foreground text-center">
                              No documents uploaded to backend yet
                            </p>
                            <div className="mt-2 flex items-center justify-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewDocument(society.documentHash)}
                                title="Try viewing by blockchain hash"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View by Hash
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 space-y-2">
                        <Button
                          className="w-full"
                          onClick={() => verifySociety(society.societyId)}
                          disabled={actionLoading === `society-${society.societyId}`}
                        >
                          {actionLoading === `society-${society.societyId}` ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Verifying...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Verify Society
                            </>
                          )}
                        </Button>
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => rejectSociety(society.societyId)}
                          disabled={actionLoading === `reject-${society.societyId}`}
                        >
                          {actionLoading === `reject-${society.societyId}` ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Rejecting...
                            </>
                          ) : (
                            <>
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

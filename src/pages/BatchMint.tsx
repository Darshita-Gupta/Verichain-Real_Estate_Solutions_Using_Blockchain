import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Upload, Loader2, FileSpreadsheet, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

interface FlatData {
  flatNumber: string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  floor: string;
  price: number;
}

export default function BatchMint() {
  const navigate = useNavigate();
  const { societyId } = useParams();
  const { address, signer } = useWallet();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [flatsData, setFlatsData] = useState<FlatData[]>([]);
  const [step, setStep] = useState<'upload' | 'preview' | 'submitted'>('upload');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      parseCSV(selectedFile);
    }
  };

  const parseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',');

      const flats: FlatData[] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length >= 6) {
          flats.push({
            flatNumber: values[0].trim(),
            squareFeet: parseInt(values[1].trim()),
            bedrooms: parseInt(values[2].trim()),
            bathrooms: parseInt(values[3].trim()),
            floor: values[4].trim(),
            price: parseFloat(values[5].trim()),
          });
        }
      }

      setFlatsData(flats);
      setStep('preview');
      toast.success(`Parsed ${flats.length} flats from CSV`);
    };
    reader.readAsText(file);
  };

  const generateBatchHash = async (data: FlatData[]): Promise<string> => {
    const jsonString = JSON.stringify(data);
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(jsonString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  };

  const autoMintFlats = async (flatsData: FlatData[], societyId: number) => {
    try {
      if (!address || !signer) return;

      const flatNFTContract = new ethers.Contract(
        CONTRACTS.FlatNFT.address,
        CONTRACTS.FlatNFT.abi,
        signer
      );

      // Prepare arrays for batch minting
      const flatNumbers = flatsData.map((f: any) => f.flatNumber);
      const squareFeets = flatsData.map((f: any) => f.squareFeet);
      const bedrooms = flatsData.map((f: any) => f.bedrooms);
      const bathrooms = flatsData.map((f: any) => f.bathrooms);
      const floors = flatsData.map((f: any) => f.floor);
      const prices = flatsData.map((f: any) => ethers.parseEther(f.price.toString()));

      toast.info(`Minting ${flatsData.length} flats...`);

      // Batch mint all flats
      const mintTx = await flatNFTContract.batchMintFlats(
        address, // Mint to society owner
        societyId,
        flatNumbers,
        squareFeets,
        bedrooms,
        bathrooms,
        floors,
        prices
      );

      await mintTx.wait();
      
      toast.success(`Successfully minted ${flatsData.length} flats! All flats are now listed for sale.`);
    } catch (error: any) {
      console.error("Error auto-minting flats:", error);
      toast.error("Auto-minting failed: " + (error.message || "Unknown error"));
    }
  };

  const handleSubmit = async () => {
    if (!address || !signer || !societyId) {
      toast.error("Please connect your wallet");
      return;
    }

    if (flatsData.length === 0) {
      toast.error("No flats data to submit");
      return;
    }

    setLoading(true);

    try {
      // Generate batch data hash
      const batchHash = await generateBatchHash(flatsData);
      console.log("Batch hash:", batchHash);

      // Connect to contract
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      // Check if society is verified
      const society = await contract.getSociety(parseInt(societyId));
      if (Number(society.status) !== 1) {
        toast.error("Society must be verified before batch minting!");
        return;
      }

      // Submit batch mint request
      const tx = await contract.requestBatchMint(
        parseInt(societyId),
        flatsData.length,
        batchHash
      );

      toast.info("Submitting batch mint request...");
      const receipt = await tx.wait();

      toast.success("Batch mint request submitted! Minting flats now...");

      // Auto-mint immediately since society is already verified
      await autoMintFlats(flatsData, parseInt(societyId));

      setStep('submitted');
    } catch (error: any) {
      console.error("Error submitting batch:", error);
      toast.error(error.message || "Failed to submit batch request");
    } finally {
      setLoading(false);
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
      <div className="container mx-auto px-4 pt-24 pb-12 max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/society-owner")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Batch Mint Flats</CardTitle>
            <CardDescription>
              Upload CSV file with flat details for Society ID: {societyId}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 'upload' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="csv">Upload CSV File</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <FileSpreadsheet className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <Input
                      id="csv"
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Label htmlFor="csv" className="cursor-pointer">
                      <span className="text-sm text-muted-foreground">
                        {file ? file.name : "Click to upload CSV file"}
                      </span>
                    </Label>
                    <p className="text-xs text-muted-foreground mt-2">
                      Format: Flat Number, Square Feet, Bedrooms, Bathrooms, Floor, Price (ETH)
                    </p>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-medium mb-2">CSV Format Example:</h4>
                  <pre className="text-xs overflow-x-auto">
                    {`Flat Number,Square Feet,Bedrooms,Bathrooms,Floor,Price (ETH)
101,1200,2,2,1,2.5
102,1500,3,2,1,3.2
201,1200,2,2,2,2.6`}
                  </pre>
                  <p className="text-xs text-muted-foreground mt-2">
                    Download sample: <a href="/sample-flats.csv" download className="text-primary underline">sample-flats.csv</a>
                  </p>
                </div>
              </>
            )}

            {step === 'preview' && (
              <>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Preview Flats Data</h3>
                    <Button variant="outline" size="sm" onClick={() => setStep('upload')}>
                      Upload Different File
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Flat #</TableHead>
                          <TableHead>Sq Ft</TableHead>
                          <TableHead>Beds</TableHead>
                          <TableHead>Baths</TableHead>
                          <TableHead>Floor</TableHead>
                          <TableHead>Price (ETH)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {flatsData.map((flat, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{flat.flatNumber}</TableCell>
                            <TableCell>{flat.squareFeet}</TableCell>
                            <TableCell>{flat.bedrooms}</TableCell>
                            <TableCell>{flat.bathrooms}</TableCell>
                            <TableCell>{flat.floor}</TableCell>
                            <TableCell>{flat.price} ETH</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                    <p className="text-sm">
                      <strong>Total Flats:</strong> {flatsData.length}
                    </p>
                    <p className="text-sm mt-1">
                      <strong>Total Value:</strong> {flatsData.reduce((sum, f) => sum + f.price, 0).toFixed(2)} ETH
                    </p>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Submit Batch Mint Request
                    </>
                  )}
                </Button>
              </>
            )}

            {step === 'submitted' && (
              <div className="text-center py-8">
                <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                <h3 className="text-2xl font-bold mb-2">Request Submitted!</h3>
                <p className="text-muted-foreground mb-6">
                  Your batch mint request for {flatsData.length} flats has been submitted.
                </p>
                <div className="bg-muted p-4 rounded-lg mb-6">
                  <h4 className="font-medium mb-2">What happens next?</h4>
                  <ol className="text-sm text-left space-y-2 list-decimal list-inside">
                    <li>Inspector will review your batch request</li>
                    <li>Once approved, flats will be minted automatically</li>
                    <li>You'll receive {flatsData.length} NFTs in your wallet</li>
                    <li>You can then list them for sale in the marketplace</li>
                  </ol>
                </div>
                <Button onClick={() => navigate("/society-owner")}>
                  Return to Dashboard
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ethers } from "ethers";
import { CONTRACTS } from "@/lib/contracts";

export default function RegisterSociety() {
  const navigate = useNavigate();
  const { address, signer } = useWallet();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    city: "",
    totalFlats: "",
  });
  const [document, setDocument] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocument(e.target.files[0]);
    }
  };

  const generateDocumentHash = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        resolve(hashHex);
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const uploadDocumentToBackend = async (file: File, societyId: number, documentHash: string) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('societyId', societyId.toString());
    formData.append('uploadedBy', address || 'unknown');

    console.log('📤 Uploading document to backend...');
    console.log('  - File:', file.name, `(${(file.size / 1024).toFixed(2)} KB)`);
    console.log('  - Society ID:', societyId);
    console.log('  - Document Hash:', documentHash);
    console.log('  - Backend URL: http://localhost:3001/api/society-documents/upload');

    try {
      // Test if backend is reachable
      console.log('🔍 Testing backend connection...');
      const healthCheck = await fetch('http://localhost:3001/health').catch(() => null);
      if (!healthCheck || !healthCheck.ok) {
        console.error('❌ Backend is NOT running on port 3001!');
        console.error('   Please start backend: npm run backend');
        toast.error('Backend server is not running. Document upload failed.');
        return;
      }
      console.log('✅ Backend is reachable');

      console.log('📤 Sending upload request...');
      const response = await fetch('http://localhost:3001/api/society-documents/upload', {
        method: 'POST',
        body: formData,
      });

      console.log('📥 Response status:', response.status);
      const result = await response.json();
      console.log('📥 Response data:', result);

      if (!result.success) {
        console.error('❌ Failed to upload document to backend:', result.error);
        toast.error('Failed to upload document: ' + result.error);
      } else {
        console.log('✅ Document uploaded to backend successfully!');
        console.log('   Document ID:', result.data.id);
        console.log('   File saved at backend');
        toast.success('Document uploaded successfully!');
      }
    } catch (error) {
      console.error('❌ Error uploading document to backend:', error);
      toast.error('Failed to upload document. Check console for details.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!address || !signer) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!document) {
      toast.error("Please upload society documents");
      return;
    }

    setLoading(true);

    try {
      // Generate document hash
      const documentHash = await generateDocumentHash(document);
      console.log("Document hash:", documentHash);

      // Connect to contract
      const contract = new ethers.Contract(
        CONTRACTS.SocietyRegistry.address,
        CONTRACTS.SocietyRegistry.abi,
        signer
      );

      // Register society
      const tx = await contract.registerSociety(
        formData.name,
        formData.location,
        formData.city,
        documentHash,
        parseInt(formData.totalFlats)
      );

      toast.info("Transaction submitted. Waiting for confirmation...");
      const receipt = await tx.wait();

      // Get society ID from the event
      console.log('Transaction receipt:', receipt);
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          console.log('Parsed event:', parsed?.name, parsed?.args);
          return parsed?.name === 'SocietyRegistered';
        } catch {
          return false;
        }
      });

      let societyId = 0;
      if (event) {
        const parsed = contract.interface.parseLog(event);
        societyId = Number(parsed?.args[0]);
        console.log('Society registered with ID:', societyId);
      } else {
        console.warn('SocietyRegistered event not found, trying to get latest society ID');
        // Fallback: try to get the society count - 1
        try {
          const societyCount = await contract.societyCounter();
          societyId = Number(societyCount) - 1;
          console.log('Using fallback society ID:', societyId);
        } catch (err) {
          console.error('Failed to get society count:', err);
        }
      }

      // Upload document to backend for inspector viewing
      console.log('Attempting to upload document with societyId:', societyId);
      if (societyId >= 0) {
        await uploadDocumentToBackend(document, societyId, documentHash);
      } else {
        console.error('Invalid society ID, skipping document upload');
      }

      toast.success("Society registered successfully!");
      navigate("/society-owner");
    } catch (error: any) {
      console.error("Error registering society:", error);
      toast.error(error.message || "Failed to register society");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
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
          <CardTitle>Register New Society</CardTitle>
          <CardDescription>
            Submit your society details for inspector verification
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Society Name *</Label>
              <Input
                id="name"
                placeholder="e.g., ABC Residency"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location/Address *</Label>
              <Textarea
                id="location"
                placeholder="e.g., Sector 21, Dwarka"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  placeholder="e.g., New Delhi"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalFlats">Total Flats *</Label>
                <Input
                  id="totalFlats"
                  type="number"
                  placeholder="e.g., 100"
                  value={formData.totalFlats}
                  onChange={(e) => setFormData({ ...formData, totalFlats: e.target.value })}
                  required
                  min="1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="document">Society Legal Documents *</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
                <Input
                  id="document"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  required
                />
                <Label htmlFor="document" className="cursor-pointer">
                  <span className="text-sm text-muted-foreground">
                    {document ? document.name : "Click to upload PDF or DOC"}
                  </span>
                </Label>
                <p className="text-xs text-muted-foreground mt-2">
                  SHA-256 hash will be generated and stored on blockchain
                </p>
              </div>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2">What happens next?</h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Your society will be submitted for verification</li>
                <li>A government-approved inspector will review your documents</li>
                <li>Once verified, you can batch mint flats for your society</li>
              </ol>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering Society...
                </>
              ) : (
                "Register Society"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

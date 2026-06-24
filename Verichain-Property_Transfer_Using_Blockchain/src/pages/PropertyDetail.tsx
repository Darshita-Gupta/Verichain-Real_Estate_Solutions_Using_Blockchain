import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, MapPin, Home, CheckCircle2, Calendar, DollarSign, Share2 } from "lucide-react";
import { toast } from "sonner";
import property1 from "@/assets/property-1.jpg";

const PropertyDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { address, isConnected, purchaseProperty, listProperty } = useWallet();
  const [isListDialogOpen, setIsListDialogOpen] = useState(false);
  const [listPrice, setListPrice] = useState("");
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isListing, setIsListing] = useState(false);

  // Mock property data - in production this would be fetched from blockchain
  const property = {
    id: "1",
    tokenId: "PROP-001",
    title: "Downtown Luxury Apartment",
    description: "Stunning modern apartment in the heart of Manhattan with breathtaking city views. Features high-end finishes, smart home technology, and access to premium building amenities including gym, pool, and 24/7 concierge.",
    address: "123 Main Street, Unit 12A",
    city: "Manhattan",
    country: "USA",
    propertyType: "apartment",
    price: "2.5",
    image: property1,
    owner: "0x1234...5678",
    verified: true,
    status: "listed",
    createdAt: "2024-01-15",
    metadata: {
      squareFeet: 1200,
      bedrooms: 2,
      bathrooms: 2,
      yearBuilt: 2020,
      amenities: ["Pool", "Gym", "Parking", "Security", "Concierge"],
    },
  };

  const isOwner = address?.toLowerCase() === property.owner.toLowerCase();

  const handlePurchase = async () => {
    if (!isConnected) {
      toast.error("Please connect your wallet first");
      return;
    }

    setIsPurchasing(true);
    try {
      await purchaseProperty(property.tokenId, property.price);
      toast.success("Purchase successful! Property transferred to your wallet");
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      console.error("Purchase error:", error);
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleList = async () => {
    if (!listPrice || parseFloat(listPrice) <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setIsListing(true);
    try {
      await listProperty(property.tokenId, listPrice);
      setIsListDialogOpen(false);
      setListPrice("");
    } catch (error) {
      console.error("Listing error:", error);
    } finally {
      setIsListing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            <div className="relative aspect-video rounded-lg overflow-hidden">
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              {property.verified && (
                <div className="absolute top-4 right-4">
                  <Badge variant="verified" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    AI Verified
                  </Badge>
                </div>
              )}
            </div>

            {/* Title & Location */}
            <div>
              <h1 className="text-4xl font-bold mb-2">{property.title}</h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-5 w-5" />
                <span className="text-lg">{property.address}</span>
              </div>
              <div className="text-muted-foreground">{property.city}, {property.country}</div>
            </div>

            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {property.description}
                </p>
              </CardContent>
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <CardTitle>Property Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Size</div>
                    <div className="font-semibold">{property.metadata.squareFeet} sq ft</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Bedrooms</div>
                    <div className="font-semibold">{property.metadata.bedrooms}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Bathrooms</div>
                    <div className="font-semibold">{property.metadata.bathrooms}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Year Built</div>
                    <div className="font-semibold">{property.metadata.yearBuilt}</div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-sm text-muted-foreground mb-2">Amenities</div>
                  <div className="flex flex-wrap gap-2">
                    {property.metadata.amenities?.map((amenity, index) => (
                      <Badge key={index} variant="secondary">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Price
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-4xl font-bold text-primary">
                  {property.price} ETH
                </div>
                
                {!isOwner && (
                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={handlePurchase}
                    disabled={isPurchasing || !isConnected}
                  >
                    {isPurchasing ? "Processing..." : "Purchase Property"}
                  </Button>
                )}

                {isOwner && (
                  <Dialog open={isListDialogOpen} onOpenChange={setIsListDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="lg" className="w-full">
                        List for Sale
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>List Property for Sale</DialogTitle>
                        <DialogDescription>
                          Set a price to list your property on the marketplace
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="price">Price (ETH)</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            placeholder="e.g., 2.5"
                            value={listPrice}
                            onChange={(e) => setListPrice(e.target.value)}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsListDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button onClick={handleList} disabled={isListing}>
                          {isListing ? "Listing..." : "List Property"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </CardContent>
            </Card>

            {/* Blockchain Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Token Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-muted-foreground">Token ID</div>
                  <div className="font-mono text-sm">{property.tokenId}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Owner</div>
                  <div className="font-mono text-sm">{property.owner}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <Badge variant={property.status === "listed" ? "default" : "secondary"}>
                    {property.status}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Minted</div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4" />
                    {new Date(property.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Share */}
            <Button variant="outline" className="w-full gap-2">
              <Share2 className="h-4 w-4" />
              Share Property
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;

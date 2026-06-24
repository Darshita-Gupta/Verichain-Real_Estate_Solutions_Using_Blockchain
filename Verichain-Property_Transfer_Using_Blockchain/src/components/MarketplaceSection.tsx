import PropertyCard from "./PropertyCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const MarketplaceSection = () => {
  const properties = [
    {
      id: 1,
      image: property1,
      title: "Downtown Luxury Apartment",
      location: "Manhattan, New York",
      price: "2.5 ETH",
      tokenId: "PROP-001",
      verified: true,
      fractional: false,
    },
    {
      id: 2,
      image: property2,
      title: "Modern Villa with Pool",
      location: "Miami Beach, Florida",
      price: "8.2 ETH",
      tokenId: "PROP-002",
      verified: true,
      fractional: true,
      investors: 24,
    },
    {
      id: 3,
      image: property3,
      title: "Penthouse Sky View",
      location: "Downtown Dubai",
      price: "5.7 ETH",
      tokenId: "PROP-003",
      verified: true,
      fractional: true,
      investors: 18,
    },
  ];

  return (
    <section id="marketplace" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Featured Properties</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Browse verified properties tokenized on the blockchain. Each asset is AI-verified and ready for investment.
          </p>
        </div>

        <Tabs defaultValue="all" className="mb-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="all">All Properties</TabsTrigger>
            <TabsTrigger value="fractional">Fractional</TabsTrigger>
            <TabsTrigger value="full">Full Ownership</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property.id} {...property} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="fractional" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.filter(p => p.fractional).map((property) => (
                <PropertyCard key={property.id} {...property} />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="full" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.filter(p => !p.fractional).map((property) => (
                <PropertyCard key={property.id} {...property} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            View All Properties
          </Button>
        </div>
      </div>
    </section>
  );
};

export default MarketplaceSection;

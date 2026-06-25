import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, CheckCircle2 } from "lucide-react";

interface PropertyCardProps {
  image: string;
  title: string;
  location: string;
  price: string;
  tokenId: string;
  verified: boolean;
  fractional?: boolean;
  investors?: number;
}

const PropertyCard = ({
  image,
  title,
  location,
  price,
  tokenId,
  verified,
  fractional = false,
  investors = 0,
}: PropertyCardProps) => {
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative h-48 overflow-hidden">
        <img src={image} alt={title} className="h-full w-full object-cover transition-transform duration-300 hover:scale-110" />
        <div className="absolute top-3 right-3">
          {verified && (
            <Badge variant="verified" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              AI Verified
            </Badge>
          )}
        </div>
        {fractional && (
          <div className="absolute top-3 left-3">
            <Badge variant="secondary">Fractional</Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <MapPin className="h-4 w-4" />
          {location}
        </div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-2xl font-bold text-primary">{price}</div>
            <div className="text-xs text-muted-foreground">Token ID: {tokenId}</div>
          </div>
          {fractional && investors > 0 && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {investors} investors
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button className="flex-1" size="sm">View Details</Button>
        <Button variant="outline" size="sm" className="flex-1">
          {fractional ? "Invest" : "Purchase"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PropertyCard;

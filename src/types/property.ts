export interface Property {
  id: string;
  tokenId: string;
  title: string;
  description: string;
  address: string;
  city: string;
  country: string;
  unitNumber?: string;
  propertyType: "apartment" | "villa" | "penthouse" | "commercial";
  price: string;
  image: string;
  owner: string;
  verified: boolean;
  status: "minted" | "listed" | "sold" | "fractional";
  fractionalShares?: number;
  totalShares?: number;
  investors?: string[];
  createdAt: string;
  listedAt?: string;
  metadata?: {
    squareFeet?: number;
    bedrooms?: number;
    bathrooms?: number;
    yearBuilt?: number;
    amenities?: string[];
  };
}

export interface PropertyFormData {
  title: string;
  description: string;
  address: string;
  city: string;
  country: string;
  unitNumber?: string;
  propertyType: "apartment" | "villa" | "penthouse" | "commercial";
  price: string;
  squareFeet?: number;
  bedrooms?: number;
  bathrooms?: number;
  yearBuilt?: number;
  amenities?: string[];
}

import { Card, CardContent } from "@/components/ui/card";
import { Shield, Zap, Users, FileCheck, Lock, TrendingUp } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Shield,
      title: "AI-Powered Verification",
      description: "Advanced AI analyzes property documents with 98%+ accuracy, ensuring authenticity and compliance.",
    },
    {
      icon: Zap,
      title: "Instant Transfers",
      description: "Smart contracts automate transactions, reducing transfer times from months to minutes.",
    },
    {
      icon: Users,
      title: "Fractional Ownership",
      description: "Invest in premium properties with any amount through tokenized fractional shares.",
    },
    {
      icon: FileCheck,
      title: "Digital Title Deeds",
      description: "NFT-based property titles eliminate paperwork and provide immutable ownership proof.",
    },
    {
      icon: Lock,
      title: "Secure Escrow",
      description: "Smart contract escrow ensures safe transactions with automated fund release.",
    },
    {
      icon: TrendingUp,
      title: "Transparent Governance",
      description: "Role-based access and on-chain compliance for regulators and stakeholders.",
    },
  ];

  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Platform Features</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Built for the future of real estate with cutting-edge technology and security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border-2 hover:border-primary/50 transition-all duration-300">
              <CardContent className="p-6">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

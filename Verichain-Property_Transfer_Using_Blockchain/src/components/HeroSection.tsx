import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import heroImage from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  const navigate = useNavigate();
  const { isConnected, connectWallet } = useWallet();

  const handleExploreClick = () => {
    if (isConnected) {
      navigate("/dashboard");
    } else {
      document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Cityscape"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/80 to-background/95" />
      </div>
      
      <div className="container relative z-10 px-4 py-20 mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm">
            <Shield className="h-4 w-4 text-primary" />
            <span>Powered by AI & Blockchain Technology</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            The Future of
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Property Ownership</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transform physical properties into digital assets. Secure, transparent, and AI-verified transactions on the blockchain.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button variant="hero" size="lg" className="gap-2" onClick={handleExploreClick}>
              {isConnected ? "Go to Dashboard" : "Explore Marketplace"}
              <ArrowRight className="h-5 w-5" />
            </Button>
            {!isConnected && (
              <Button variant="outline" size="lg" onClick={connectWallet}>
                Connect Wallet
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Instant Transfers</h3>
              <p className="text-sm text-muted-foreground">
                Complete property transfers in minutes, not months
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">AI Verification</h3>
              <p className="text-sm text-muted-foreground">
                Every document verified with 98%+ accuracy
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">Fractional Investment</h3>
              <p className="text-sm text-muted-foreground">
                Invest in premium properties with any amount
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

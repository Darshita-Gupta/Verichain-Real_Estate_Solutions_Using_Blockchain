import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "@/contexts/WalletContext";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import RegisterProperty from "./pages/RegisterProperty";
import PropertyDetail from "./pages/PropertyDetail";
import RoleSelection from "./pages/RoleSelection";
import SocietyOwner from "./pages/SocietyOwner";
import RegisterSociety from "./pages/RegisterSociety";
import Inspector from "./pages/Inspector";
import BatchMint from "./pages/BatchMint";
import Marketplace from "./pages/Marketplace";
import SocietyFlats from "./pages/SocietyFlats";
import MyNFTs from "./pages/MyNFTs";
import MyProperties from "./pages/MyProperties";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <WalletProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/register-property" element={<RegisterProperty />} />
            <Route path="/property/:id" element={<PropertyDetail />} />
            
            {/* Society-based workflow routes */}
            <Route path="/society-owner" element={<SocietyOwner />} />
            <Route path="/register-society" element={<RegisterSociety />} />
            <Route path="/batch-mint/:societyId" element={<BatchMint />} />
            <Route path="/inspector" element={<Inspector />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/society/:societyId/flats" element={<SocietyFlats />} />
            <Route path="/my-nfts" element={<MyNFTs />} />
            <Route path="/my-properties" element={<MyProperties />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </WalletProvider>
  </QueryClientProvider>
);

export default App;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Wallet, Home, LayoutDashboard, Menu, LogOut, Package } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { useNavigate, useLocation } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import RoleSelectionDialog from "./RoleSelectionDialog";

const Navigation = () => {
  const { address, isConnected, connectWallet, disconnectWallet } = useWallet();
  const navigate = useNavigate();
  const location = useLocation();
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);

  const handleWalletClick = () => {
    if (!isConnected) {
      connectWallet();
    }
  };

  const handleDashboardClick = () => {
    if (isConnected) {
      setRoleDialogOpen(true);
    } else {
      connectWallet();
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <img
              src="/propchain-logo.png"
              alt="PropChain Logo"
              className="h-12 w-12 object-contain"
            />
            <span className="text-xl font-bold">PropChain</span>
          </button>

          <div className="hidden md:flex items-center gap-6">
            <button
              onClick={() => navigate("/#marketplace")}
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Marketplace
            </button>
            {isConnected && (
              <button
                onClick={handleDashboardClick}
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Dashboard
              </button>
            )}
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
              Features
            </a>
          </div>

          <div className="flex items-center gap-3">
            {isConnected ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Wallet className="h-4 w-4 mr-2" />
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={handleDashboardClick}>
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/my-properties")}>
                    <Package className="h-4 w-4 mr-2" />
                    My Properties
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={disconnectWallet}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="hero" size="sm" onClick={handleWalletClick}>
                <Wallet className="h-4 w-4" />
                Connect Wallet
              </Button>
            )}
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
      <RoleSelectionDialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen} />
    </nav>
  );
};

export default Navigation;

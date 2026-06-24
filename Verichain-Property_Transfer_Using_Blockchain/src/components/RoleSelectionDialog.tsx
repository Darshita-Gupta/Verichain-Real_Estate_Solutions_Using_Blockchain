import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, ShieldCheck, ShoppingCart } from "lucide-react";

interface RoleSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function RoleSelectionDialog({ open, onOpenChange }: RoleSelectionDialogProps) {
  const navigate = useNavigate();

  const roles = [
    {
      id: "society-owner",
      title: "Society Owner",
      description: "Register societies and mint flats in batches",
      icon: Building2,
      color: "bg-blue-500",
      path: "/society-owner",
    },
    {
      id: "inspector",
      title: "Inspector",
      description: "Verify societies and approve batch minting",
      icon: ShieldCheck,
      color: "bg-green-500",
      path: "/inspector",
    },
    {
      id: "buyer",
      title: "Buyer",
      description: "Browse and purchase flats from verified societies",
      icon: ShoppingCart,
      color: "bg-purple-500",
      path: "/marketplace",
    },
  ];

  const handleRoleSelect = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Select Your Role</DialogTitle>
          <DialogDescription>
            Choose how you want to interact with PropChain
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid md:grid-cols-3 gap-4 py-4">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role.path)}
                className="flex flex-col items-center p-6 rounded-lg border-2 border-border hover:border-primary hover:shadow-lg transition-all group"
              >
                <div className={`w-16 h-16 rounded-full ${role.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{role.title}</h3>
                <p className="text-sm text-muted-foreground text-center">
                  {role.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          You can switch roles anytime from the navigation menu
        </div>
      </DialogContent>
    </Dialog>
  );
}

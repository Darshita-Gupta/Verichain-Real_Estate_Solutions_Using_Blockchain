import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, ShieldCheck, ShoppingCart } from "lucide-react";
import Spline from '@splinetool/react-spline';

export default function RoleSelection() {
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

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Spline Background - Cropped from bottom with left margin */}
      <div className="absolute top-0 left-[20vw] right-0 h-screen z-0 overflow-hidden">
        <Spline
          scene="https://prod.spline.design/tGTXuJ74mjIdBxy8/scene.splinecode"
        />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Role Cards - Left Side */}
          <div className="flex flex-col gap-6">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <Card
                  key={role.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer backdrop-blur-sm bg-background/80"
                  onClick={() => navigate(role.path)}
                >
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-full ${role.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <CardTitle>{role.title}</CardTitle>
                        <CardDescription>{role.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className={`w-full ${role.color.replace('bg-', 'bg-').replace('-500', '-500 hover:bg-').replace('blue', 'blue').replace('green', 'green').replace('purple', 'purple')}-600 text-white`}
                    >
                      Continue as {role.title}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Right Side - Empty for Background Visibility */}
          <div className="hidden lg:block" />
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground backdrop-blur-sm bg-background/60 inline-block px-4 py-2 rounded-full">
            Connected with MetaMask • Localhost Network
          </p>
        </div>
      </div>
    </div>
  );
}

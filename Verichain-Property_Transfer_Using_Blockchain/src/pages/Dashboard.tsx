import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/contexts/WalletContext";
import Navigation from "@/components/Navigation";
import RoleSelection from "./RoleSelection";

const Dashboard = () => {
  const navigate = useNavigate();
  const { isConnected } = useWallet();

  useEffect(() => {
    if (!isConnected) {
      navigate("/");
      return;
    }
  }, [isConnected, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-20">
        <RoleSelection />
      </div>
    </div>
  );
};

export default Dashboard;

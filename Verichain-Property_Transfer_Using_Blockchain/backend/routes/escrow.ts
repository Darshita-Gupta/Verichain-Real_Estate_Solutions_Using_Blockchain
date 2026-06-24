import express, { Request, Response } from "express";
import { escrowQueries } from "../database";

const router = express.Router();

// Get escrow by ID
router.get("/:escrowId", async (req: Request, res: Response) => {
  try {
    const escrowId = parseInt(req.params.escrowId);
    const escrow = escrowQueries.getById(escrowId);
    
    if (!escrow) {
      return res.status(404).json({ success: false, error: "Escrow not found" });
    }
    
    res.json({ success: true, data: escrow });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get escrows by buyer
router.get("/buyer/:address", async (req: Request, res: Response) => {
  try {
    const address = req.params.address.toLowerCase();
    const escrows = escrowQueries.getByBuyer(address);
    res.json({ success: true, data: escrows });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get escrows by seller
router.get("/seller/:address", async (req: Request, res: Response) => {
  try {
    const address = req.params.address.toLowerCase();
    const escrows = escrowQueries.getBySeller(address);
    res.json({ success: true, data: escrows });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

import express, { Request, Response } from "express";
import { propertyQueries, transactionQueries } from "../database";

const router = express.Router();

// Get all properties
router.get("/", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    
    const properties = propertyQueries.getAll(limit, offset);
    res.json({ success: true, data: properties });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get property by token ID
router.get("/:tokenId", async (req: Request, res: Response) => {
  try {
    const tokenId = parseInt(req.params.tokenId);
    const property = propertyQueries.getByTokenId(tokenId);
    
    if (!property) {
      return res.status(404).json({ success: false, error: "Property not found" });
    }
    
    res.json({ success: true, data: property });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get properties by owner
router.get("/owner/:address", async (req: Request, res: Response) => {
  try {
    const address = req.params.address.toLowerCase();
    const properties = propertyQueries.getByOwner(address);
    res.json({ success: true, data: properties });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get property transaction history
router.get("/:tokenId/history", async (req: Request, res: Response) => {
  try {
    const tokenId = parseInt(req.params.tokenId);
    const transactions = transactionQueries.getByTokenId(tokenId);
    res.json({ success: true, data: transactions });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

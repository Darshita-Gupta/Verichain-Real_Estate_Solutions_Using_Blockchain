import express, { Express, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { initDatabase } from "./database";
import propertyRoutes from "./routes/property";
import escrowRoutes from "./routes/escrow";
import documentRoutes from "./routes/document";
import societyDocumentRoutes from "./routes/societyDocument";
import { startBlockchainListener } from "./blockchain/listener";

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploaded documents
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "PropChain Backend API",
  });
});

// API Routes
app.use("/api/properties", propertyRoutes);
app.use("/api/escrow", escrowRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/society-documents", societyDocumentRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// Initialize database and start server
async function startServer() {
  try {
    console.log("🔧 Initializing database...");
    await initDatabase();
    console.log("✅ Database initialized");

    // Start server first
    app.listen(PORT, () => {
      console.log(`\n🚀 PropChain Backend API running on port ${PORT}`);
      console.log(`📡 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API Base URL: http://localhost:${PORT}/api\n`);
    });

    // Blockchain listener disabled temporarily (needs update for FlatNFT events)
    console.log("⚠️  Blockchain listener disabled (under maintenance)");
    console.log("   API is fully functional without event tracking");
    
    // Uncomment when listener is updated:
    // try {
    //   await startBlockchainListener();
    //   console.log("✅ Blockchain listener started");
    // } catch (error) {
    //   console.warn("⚠️  Blockchain listener failed to start");
    // }
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

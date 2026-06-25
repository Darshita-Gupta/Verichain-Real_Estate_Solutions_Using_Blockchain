import express, { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { documentQueries } from "../database";
import { generateFileHash } from "../utils/hash";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and image files are allowed"));
    }
  },
});

// Upload document
router.post("/upload", upload.single("document"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    const { propertyId, uploadedBy } = req.body;
    
    // Generate document hash
    const fileBuffer = fs.readFileSync(req.file.path);
    const documentHash = generateFileHash(fileBuffer);

    // Check if document already exists
    const existing = documentQueries.getByHash(documentHash);
    if (existing) {
      // Delete duplicate file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ 
        success: false, 
        error: "Document already exists",
        documentHash 
      });
    }

    // Store document info in database
    const result = documentQueries.insert({
      propertyId: propertyId ? parseInt(propertyId) : null,
      documentHash,
      filePath: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: uploadedBy || "unknown",
    });

    res.json({
      success: true,
      data: {
        id: result.lastInsertRowid,
        documentHash,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get document by hash
router.get("/hash/:hash", async (req: Request, res: Response) => {
  try {
    const documentHash = req.params.hash;
    const document = documentQueries.getByHash(documentHash);
    
    if (!document) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }
    
    res.json({ success: true, data: document });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get documents by property ID
router.get("/property/:propertyId", async (req: Request, res: Response) => {
  try {
    const propertyId = parseInt(req.params.propertyId);
    const documents = documentQueries.getByPropertyId(propertyId);
    res.json({ success: true, data: documents });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Download document
router.get("/download/:hash", async (req: Request, res: Response) => {
  try {
    const documentHash = req.params.hash;
    const document: any = documentQueries.getByHash(documentHash);
    
    if (!document) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }
    
    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ success: false, error: "File not found on server" });
    }
    
    res.download(document.file_path, document.file_name);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

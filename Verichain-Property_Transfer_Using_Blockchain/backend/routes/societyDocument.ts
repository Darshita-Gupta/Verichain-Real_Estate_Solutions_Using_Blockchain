import express, { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { societyDocumentQueries } from "../database";
import { generateFileHash } from "../utils/hash";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "..", "uploads", "societies");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `society-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'application/msword' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOC, DOCX and image files are allowed"));
    }
  },
});

// Upload society document
router.post("/upload", upload.single("document"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    const { societyId, uploadedBy } = req.body;
    
    if (!societyId) {
      // Delete uploaded file if societyId is missing
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: "Society ID is required" });
    }
    
    // Generate document hash
    const fileBuffer = fs.readFileSync(req.file.path);
    const documentHash = generateFileHash(fileBuffer);

    // Check if document already exists for this society
    let finalFileName = req.file.originalname;
    const existing = societyDocumentQueries.getByHash(documentHash);
    if (existing) {
      // If duplicate exists, add counter suffix to filename
      const ext = path.extname(req.file.originalname);
      const nameWithoutExt = path.basename(req.file.originalname, ext);
      
      // Find the next available counter
      let counter = 1;
      let testFileName = `${nameWithoutExt} (${counter})${ext}`;
      let testHash = documentHash;
      
      // Keep incrementing counter until we find a unique filename
      while (societyDocumentQueries.getByHash(testHash)) {
        counter++;
        testFileName = `${nameWithoutExt} (${counter})${ext}`;
        // For display purposes, we'll use the modified filename
        // The hash will be the same, but we'll allow it with different display name
        break; // Allow same hash with different display name
      }
      
      finalFileName = testFileName;
    }

    // Store document info in database
    const result = societyDocumentQueries.insert({
      societyId: parseInt(societyId),
      documentHash,
      filePath: req.file.path,
      fileName: finalFileName,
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
    console.error("Error uploading society document:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get documents by society ID
router.get("/society/:societyId", async (req: Request, res: Response) => {
  try {
    const societyId = parseInt(req.params.societyId);
    const documents = societyDocumentQueries.getBySocietyId(societyId);
    res.json({ success: true, data: documents });
  } catch (error: any) {
    console.error("Error fetching society documents:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get document by hash
router.get("/hash/:hash", async (req: Request, res: Response) => {
  try {
    const documentHash = req.params.hash;
    const document = societyDocumentQueries.getByHash(documentHash);
    
    if (!document) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }
    
    res.json({ success: true, data: document });
  } catch (error: any) {
    console.error("Error fetching document:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Download document by hash
router.get("/download/:hash", async (req: Request, res: Response) => {
  try {
    const documentHash = req.params.hash;
    const document: any = societyDocumentQueries.getByHash(documentHash);
    
    if (!document) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }
    
    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ success: false, error: "File not found on server" });
    }
    
    res.download(document.file_path, document.file_name);
  } catch (error: any) {
    console.error("Error downloading document:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// View/serve document by hash (for inline viewing)
router.get("/view/:hash", async (req: Request, res: Response) => {
  try {
    const documentHash = req.params.hash;
    const document: any = societyDocumentQueries.getByHash(documentHash);
    
    if (!document) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }
    
    if (!fs.existsSync(document.file_path)) {
      return res.status(404).json({ success: false, error: "File not found on server" });
    }
    
    // Set appropriate content type
    res.setHeader('Content-Type', document.mime_type);
    res.setHeader('Content-Disposition', `inline; filename="${document.file_name}"`);
    
    // Stream the file
    const fileStream = fs.createReadStream(document.file_path);
    fileStream.pipe(res);
  } catch (error: any) {
    console.error("Error viewing document:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

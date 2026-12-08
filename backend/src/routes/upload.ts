import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import { sha256Hex } from "../utils/hash";

// backend/uploads (punon edhe në src edhe në dist)
export const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const router = Router();

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const pdfOnly: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (file.mimetype !== "application/pdf") {
    return cb(new Error("Only PDF files are allowed"));
  }
  cb(null, true);
};

const diskUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, _file, cb) => cb(null, `${randomUUID()}.pdf`),
  }),
  limits: { fileSize: MAX_SIZE },
  fileFilter: pdfOnly,
});

// Për verifikim: PDF-ja nuk ruhet, vetëm llogaritet hash-i
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: pdfOnly,
});

// POST /api/upload  -> ruan PDF-në dhe kthen URL + hash
router.post("/", diskUpload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF uploaded (field name: file)" });
  }
  const hash = sha256Hex(fs.readFileSync(req.file.path));
  const url = `${req.protocol}://${req.get("host")}/files/${req.file.filename}`;
  res.status(201).json({
    originalName: req.file.originalname,
    fileName: req.file.filename,
    size: req.file.size,
    url,
    hash,
  });
});

// POST /api/upload/hash  -> vetëm hash, pa ruajtur skedarin
router.post("/hash", memoryUpload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF uploaded (field name: file)" });
  }
  res.json({
    originalName: req.file.originalname,
    size: req.file.size,
    hash: sha256Hex(req.file.buffer),
  });
});

router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(400).json({ error: err.message });
});

export default router;

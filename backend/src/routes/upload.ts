import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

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

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  // Emër unik, që dy skedarë me emër të njëjtë të mos mbishkruhen
  filename: (_req, _file, cb) => cb(null, `${randomUUID()}.pdf`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: pdfOnly,
});

// POST /api/upload  (form-data, fusha: file)
router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF uploaded (field name: file)" });
  }
  const url = `${req.protocol}://${req.get("host")}/files/${req.file.filename}`;
  res.status(201).json({
    originalName: req.file.originalname,
    fileName: req.file.filename,
    size: req.file.size,
    url,
  });
});

router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(400).json({ error: err.message });
});

export default router;

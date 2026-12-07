import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";

const router = Router();

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const pdfOnly: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (file.mimetype !== "application/pdf") {
    return cb(new Error("Only PDF files are allowed"));
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: pdfOnly,
});

// POST /api/upload  (form-data, fusha: file)
router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF uploaded (field name: file)" });
  }
  res.status(201).json({
    originalName: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
});

// Gabimet e multer (tip i gabuar, skedar shumë i madh etj.)
router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(400).json({ error: err.message });
});

export default router;

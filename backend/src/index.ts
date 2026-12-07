import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import contractsRouter from "./routes/contracts";
import uploadRouter from "./routes/upload";
import { users } from "./db";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/users", (_req, res) => {
  res.json(Array.from(users.values()));
});

app.use("/api/contracts", contractsRouter);
app.use("/api/upload", uploadRouter);

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

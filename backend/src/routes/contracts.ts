import { Router } from "express";
import { randomUUID } from "crypto";
import { contracts, users } from "../db";
import {
  Contract,
  ContractStatus,
  allowedTransitions,
} from "../models/contract";

const router = Router();

// GET /api/contracts?status=DRAFT
router.get("/", (req, res) => {
  let list = Array.from(contracts.values());
  const { status } = req.query;
  if (typeof status === "string") {
    list = list.filter((c) => c.status === status);
  }
  res.json(list);
});

// GET /api/contracts/:id
router.get("/:id", (req, res) => {
  const contract = contracts.get(req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found" });
  res.json(contract);
});

// POST /api/contracts
router.post("/", (req, res) => {
  const { title, description, amount, creatorId, counterpartyId } = req.body;

  if (!title || typeof amount !== "number" || amount < 0) {
    return res.status(400).json({ error: "title and a valid amount are required" });
  }
  if (!users.has(creatorId) || !users.has(counterpartyId)) {
    return res.status(400).json({ error: "creatorId or counterpartyId is invalid" });
  }
  if (creatorId === counterpartyId) {
    return res.status(400).json({ error: "creator and counterparty must differ" });
  }

  const now = new Date().toISOString();
  const contract: Contract = {
    id: randomUUID(),
    title,
    description: description ?? "",
    amount,
    creatorId,
    counterpartyId,
    status: "DRAFT",
    createdAt: now,
    updatedAt: now,
  };
  contracts.set(contract.id, contract);
  res.status(201).json(contract);
});

// PUT /api/contracts/:id  (vetëm në DRAFT)
router.put("/:id", (req, res) => {
  const contract = contracts.get(req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found" });
  if (contract.status !== "DRAFT") {
    return res.status(409).json({ error: "Only DRAFT contracts can be edited" });
  }

  const { title, description, amount } = req.body;
  if (title !== undefined) contract.title = title;
  if (description !== undefined) contract.description = description;
  if (amount !== undefined) {
    if (typeof amount !== "number" || amount < 0) {
      return res.status(400).json({ error: "amount must be a positive number" });
    }
    contract.amount = amount;
  }
  contract.updatedAt = new Date().toISOString();
  res.json(contract);
});

// PATCH /api/contracts/:id/status
router.patch("/:id/status", (req, res) => {
  const contract = contracts.get(req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found" });

  const next = req.body.status as ContractStatus;
  if (!allowedTransitions[contract.status].includes(next)) {
    return res.status(409).json({
      error: `Cannot change status from ${contract.status} to ${next}`,
    });
  }
  contract.status = next;
  contract.updatedAt = new Date().toISOString();
  res.json(contract);
});

// DELETE /api/contracts/:id  (vetëm në DRAFT)
router.delete("/:id", (req, res) => {
  const contract = contracts.get(req.params.id);
  if (!contract) return res.status(404).json({ error: "Contract not found" });
  if (contract.status !== "DRAFT") {
    return res.status(409).json({ error: "Only DRAFT contracts can be deleted" });
  }
  contracts.delete(contract.id);
  res.status(204).send();
});

export default router;

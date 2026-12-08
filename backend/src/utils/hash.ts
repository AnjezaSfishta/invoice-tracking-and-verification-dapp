import { createHash } from "crypto";

// Kthen SHA-256 si string hex me prefiks 0x (32 bajt, i përshtatshëm për bytes32 në Solidity)
export function sha256Hex(data: Buffer): string {
  return "0x" + createHash("sha256").update(data).digest("hex");
}

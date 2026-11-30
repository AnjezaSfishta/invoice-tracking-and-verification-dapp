export type Role = "creator" | "counterparty" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  walletAddress?: string;
  createdAt: string;
}

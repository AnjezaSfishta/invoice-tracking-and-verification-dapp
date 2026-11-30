export type ContractStatus =
  | "DRAFT"
  | "SENT"
  | "SIGNED"
  | "COMPLETED"
  | "CANCELLED";

export interface Contract {
  id: string;
  title: string;
  description: string;
  amount: number;
  creatorId: string;
  counterpartyId: string;
  status: ContractStatus;
  createdAt: string;
  updatedAt: string;
}

// Status flow: cilat kalime lejohen nga cili status (njëjtë me smart contract-in)
export const allowedTransitions: Record<ContractStatus, ContractStatus[]> = {
  DRAFT: ["SENT", "CANCELLED"],
  SENT: ["SIGNED", "CANCELLED"],
  SIGNED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

import { randomUUID } from "crypto";
import { User } from "./models/user";
import { Contract } from "./models/contract";

// Ruajtje në memorie. Zëvendësoje me databazën e zgjedhur në dokumentacion
// (PostgreSQL, MongoDB etj.) kur të jetë gati; ndërfaqja e modeleve mbetet e njëjtë.
export const users = new Map<string, User>();
export const contracts = new Map<string, Contract>();

function seedUser(name: string, email: string, role: User["role"]): User {
  const user: User = {
    id: randomUUID(),
    name,
    email,
    role,
    createdAt: new Date().toISOString(),
  };
  users.set(user.id, user);
  return user;
}

// Përdorues shembull për testim
seedUser("Alice Creator", "alice@example.com", "creator");
seedUser("Bob Counterparty", "bob@example.com", "counterparty");

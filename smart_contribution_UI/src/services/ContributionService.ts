import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";

// Backend has no contributions API yet, so data is kept in localStorage.
// When the API is ready, replace these bodies with apiClient calls
// (e.g. apiClient.get<Contribution[]>("/contributions")) — the signatures stay the same.
const STORAGE_KEY = "contributions";

const readAll = (): Contribution[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const writeAll = (items: Contribution[]) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

export const getContributions = async (): Promise<Contribution[]> => readAll();

export const getContributionById = async (
  id: string
): Promise<Contribution | undefined> => readAll().find((c) => c.id === id);

export const createContribution = async (
  data: ContributionInput
): Promise<Contribution> => {
  const item: Contribution = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), item]);
  return item;
};

export const updateContribution = async (
  id: string,
  data: ContributionInput
): Promise<Contribution> => {
  const items = readAll();
  const index = items.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Contribution not found");
  items[index] = { ...items[index], ...data };
  writeAll(items);
  return items[index];
};

export const deleteContribution = async (id: string): Promise<void> =>
  writeAll(readAll().filter((c) => c.id !== id));

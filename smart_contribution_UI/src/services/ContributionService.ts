import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";

// Backend has no contributions API yet, so data is kept in localStorage.
// When the API is ready, replace these bodies with apiClient calls
// (e.g. apiClient.get<Contribution[]>("/contributions")) — the signatures stay the same.
const STORAGE_KEY = "contributions";

// Records saved before the min-amount / collection-mode change used `amount` and `status`.
type StoredContribution = Contribution & { amount?: number; status?: string };

const normalize = (stored: StoredContribution): Contribution => {
  const { amount, ...rest } = stored;
  delete rest.status;
  return {
    ...rest,
    minAmount: rest.minAmount ?? amount ?? 0,
    collectionMode: rest.collectionMode ?? "BOTH",
    contributorIds: rest.contributorIds ?? [],
  };
};

const readAll = (): Contribution[] => {
  try {
    const items: StoredContribution[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return items.map(normalize);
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
    contributorIds: [],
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

export const setContributionContributors = async (
  id: string,
  contributorIds: string[]
): Promise<Contribution> => {
  const items = readAll();
  const index = items.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Contribution not found");
  items[index] = { ...items[index], contributorIds };
  writeAll(items);
  return items[index];
};

export const deleteContribution = async (id: string): Promise<void> =>
  writeAll(readAll().filter((c) => c.id !== id));

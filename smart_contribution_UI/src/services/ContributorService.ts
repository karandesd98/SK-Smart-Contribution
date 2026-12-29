import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";

// Backend has no contributors API yet, so data is kept in localStorage.
// When the API is ready, replace these bodies with apiClient calls
// (e.g. apiClient.get<Contributor[]>("/contributors")) — the signatures stay the same.
const STORAGE_KEY = "contributors";

const readAll = (): Contributor[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const writeAll = (items: Contributor[]) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

export const getContributors = async (): Promise<Contributor[]> => readAll();

export const getContributorById = async (
  id: string
): Promise<Contributor | undefined> => readAll().find((c) => c.id === id);

export const createContributor = async (
  data: ContributorInput
): Promise<Contributor> => {
  const item: Contributor = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), item]);
  return item;
};

export const updateContributor = async (
  id: string,
  data: ContributorInput
): Promise<Contributor> => {
  const items = readAll();
  const index = items.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Contributor not found");
  items[index] = { ...items[index], ...data };
  writeAll(items);
  return items[index];
};

export const deleteContributor = async (id: string): Promise<void> =>
  writeAll(readAll().filter((c) => c.id !== id));

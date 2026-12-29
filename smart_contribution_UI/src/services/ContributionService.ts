import axios from "axios";
import apiClient from "@/config/apiClient";
import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";

const BASE = "/contributions";

// The backend returns null for an empty description / end date; the UI expects strings.
const normalize = (c: Contribution): Contribution => ({
  ...c,
  description: c.description ?? "",
  endDate: c.endDate ?? "",
  contributorIds: c.contributorIds ?? [],
});

// An empty end date is optional, so it is sent as null rather than "".
const toPayload = (data: ContributionInput) => ({
  ...data,
  endDate: data.endDate || null,
});

export const getContributions = async (): Promise<Contribution[]> => {
  const { data } = await apiClient.get<Contribution[]>(BASE);
  return data.map(normalize);
};

export const getContributionById = async (
  id: string
): Promise<Contribution | undefined> => {
  try {
    const { data } = await apiClient.get<Contribution>(`${BASE}/${id}`);
    return normalize(data);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return undefined;
    throw error;
  }
};

export const createContribution = async (
  data: ContributionInput
): Promise<Contribution> => {
  const res = await apiClient.post<Contribution>(BASE, toPayload(data));
  return normalize(res.data);
};

export const updateContribution = async (
  id: string,
  data: ContributionInput
): Promise<Contribution> => {
  const res = await apiClient.put<Contribution>(`${BASE}/${id}`, toPayload(data));
  return normalize(res.data);
};

export const setContributionContributors = async (
  id: string,
  contributorIds: string[]
): Promise<Contribution> => {
  const res = await apiClient.put<Contribution>(`${BASE}/${id}/contributors`, {
    contributorIds,
  });
  return normalize(res.data);
};

export const deleteContribution = async (id: string): Promise<void> => {
  await apiClient.delete(`${BASE}/${id}`);
};

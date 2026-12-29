import axios from "axios";
import apiClient from "@/config/apiClient";
import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";

const BASE = "/contributors";

export const getContributors = async (): Promise<Contributor[]> => {
  const { data } = await apiClient.get<Contributor[]>(BASE);
  return data;
};

export const getContributorById = async (
  id: string
): Promise<Contributor | undefined> => {
  try {
    const { data } = await apiClient.get<Contributor>(`${BASE}/${id}`);
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return undefined;
    throw error;
  }
};

export const createContributor = async (
  data: ContributorInput
): Promise<Contributor> => {
  const res = await apiClient.post<Contributor>(BASE, data);
  return res.data;
};

export const updateContributor = async (
  id: string,
  data: ContributorInput
): Promise<Contributor> => {
  const res = await apiClient.put<Contributor>(`${BASE}/${id}`, data);
  return res.data;
};

export const deleteContributor = async (id: string): Promise<void> => {
  await apiClient.delete(`${BASE}/${id}`);
};

export type CollectionMode = "ONLINE" | "OFFLINE" | "BOTH";

export default interface Contribution {
  id: string;
  title: string;
  description: string;
  minAmount: number;
  startDate: string;
  endDate: string;
  collectionMode: CollectionMode;
  contributorIds: string[];
  createdAt: string;
}

export type ContributionInput = Omit<Contribution, "id" | "createdAt" | "contributorIds">;

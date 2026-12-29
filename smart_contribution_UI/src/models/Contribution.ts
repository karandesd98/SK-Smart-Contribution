export type ContributionStatus = "ACTIVE" | "CLOSED";

export default interface Contribution {
  id: string;
  title: string;
  description: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: ContributionStatus;
  createdAt: string;
}

export type ContributionInput = Omit<Contribution, "id" | "createdAt">;

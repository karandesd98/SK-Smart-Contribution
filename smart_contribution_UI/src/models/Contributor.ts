export type ContributorStatus = "ACTIVE" | "INACTIVE";

export default interface Contributor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
  status: ContributorStatus;
  createdAt: string;
}

export type ContributorInput = Omit<Contributor, "id" | "createdAt">;

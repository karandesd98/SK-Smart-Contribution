export default interface Contributor {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
}

export type ContributorInput = Omit<Contributor, "id" | "createdAt">;

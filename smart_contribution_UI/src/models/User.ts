export default interface User {
  id: string;
  email: string;
  name?: string;
  password?: string;
  image?: string;
  enable?: boolean;
  roles?: Array<{ id: string; name: string }>;
  createdAt?: string;
  updatedAt?: string;
  provider: string;
}

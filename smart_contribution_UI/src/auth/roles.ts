import type User from "@/models/User";

export const isAdmin = (user?: User | null) =>
  !!user?.roles?.some((r) => r.name === "ROLE_ADMIN");

// Page to open right after login.
export const getHomePath = (user?: User | null) =>
  isAdmin(user) ? "/dashboard/contributions" : "/dashboard";

import type { UserRole } from "@/lib/user-roles";

export const roleInfo: Record<UserRole, { name: string; description: string }> = {
  reviewer: {
    name: "Reviewer",
    description: "Sees the dashboard, analytics and responses of the surveys you choose. Can't change anything.",
  },
  admin: { name: "Admin", description: "Manages every survey, its questions and dates, and who can sign in." },
};

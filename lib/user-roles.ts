/** "admin" manages everything; "reviewer" reads the results of the surveys they were given. */
export const userRoles = ["admin", "reviewer"] as const;
export type UserRole = (typeof userRoles)[number];

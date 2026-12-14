/**
 * The universities the list starts with. Migration 0006 adds them to the
 * database, where admins manage them; this copy is for running without one.
 */
export const seedUniversities = [
  "Eastern Technical University of Sierra Leone",
  "Ernest Bai Koroma University of Science and Technology",
  "Limkokwing University of Creative Technology, Sierra Leone",
  "Milton Margai Technical University",
  "Njala University",
  "University of Makeni",
  "University of Sierra Leone",
] as const;

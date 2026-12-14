/** Option lists reused across sections. */
export const regions = ["Western Area", "North West", "Northern", "Southern", "Eastern"] as const;
export const yesNo = ["Yes", "No"] as const;
export const yesNoPlanned = ["Yes", "No", "Planned"] as const;
export const yesPartlyNo = ["Yes", "Partly", "No"] as const;
export const degreeImportance = ["Very important", "Important", "Slightly important", "Not important"] as const;
export const retentionShares = ["Under 25%", "25% to 49%", "50% to 74%", "75% or more"] as const;
export const recruitmentOutlook = ["Increase", "Stay the same", "Decrease"] as const;
export const skillScale = ["Very poor", "Poor", "Fair", "Good", "Very good"] as const;
export const maleFemaleTotal = [
  { id: "male", label: "Male", type: "number" },
  { id: "female", label: "Female", type: "number" },
  { id: "total", label: "Total", type: "number", sumOf: ["male", "female"] },
] as const;
export const universityReadiness = [
  { id: "row", label: "Institution", type: "university" },
  { id: "number", label: "Number hired", type: "number" },
  { id: "readiness", label: "Job readiness (1 to 5)", type: "rating" },
] as const;

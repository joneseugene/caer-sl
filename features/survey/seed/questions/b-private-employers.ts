import {
  degreeImportance, maleFemaleTotal, recruitmentOutlook, regions, retentionShares, skillScale,
  universityReadiness, yesNo,
} from "../options";
import type { SeedSection } from "../types";

export const sectionB: SeedSection = {
  section: "private-employers",
  parts: [
    {
      title: "About your organisation",
      questions: [
        { id: "B1", type: "text", label: "Name of organisation" },
        {
          id: "B2", type: "single", label: "In which sector does the organisation mainly operate?", other: true,
          options: [
            "Agriculture and fisheries", "Mining and quarrying", "Construction and real estate", "Manufacturing",
            "Telecommunications and ICT", "Banking, finance and insurance", "Trade and retail",
            "Hotels, restaurants and tourism", "Health services", "Private education and training",
            "Transport and logistics", "Energy and utilities", "Media and communication",
            "Law, audit, accounting and consultancy",
          ],
        },
        { id: "B3", type: "single", label: "How many people work for the organisation in total?", options: ["1 to 9", "10 to 49", "50 to 249", "250 or more"], inline: true },
        { id: "B4", type: "single", label: "In which region is the head office located?", options: regions },
        { id: "B5", type: "single", label: "For how many years has the organisation been operating?", options: ["Under 2", "2 to 5", "6 to 10", "Over 10"], inline: true },
        { id: "B6", type: "single", label: "Is the organisation formally registered?", options: yesNo, inline: true },
        { id: "B7", type: "text", label: "What is your position in the organisation?" },
        { id: "B8", type: "single", label: "How important is a university degree when you recruit for professional or management posts?", options: degreeImportance },
        { id: "B9", type: "rating", label: "How would you rate the quality of graduates from Sierra Leonean universities?", low: "Very poor", high: "Very good" },
        { id: "B10", type: "text", multiline: true, label: "In your own words, what is your biggest difficulty in finding suitable staff?" },
      ],
    },
    {
      title: "Hiring graduates",
      questions: [
        {
          id: "B11", type: "table", label: "How many people with a university degree work for the organisation at present?",
          rowHeader: "Item", columns: maleFemaleTotal,
          rows: ["Employees holding a university degree", "Graduates recruited in the last 12 months", "Of these, graduates of Sierra Leonean universities"],
        },
        {
          id: "B12", type: "table", label: "How many graduates did you recruit in the last 12 months, by type of position?",
          rowHeader: "Type of position", totalRow: true,
          columns: [{ id: "number", label: "Number hired", type: "number" }],
          rows: ["Permanent", "Fixed term contract", "Internship or trainee programme", "Casual or temporary"],
        },
        {
          id: "B13", showIf: { question: "B12", test: "more", anyOf: ["0"] }, type: "table", label: "Which universities did you hire the most graduates from in the last 12 months, and how ready for work were they?",
          help: "Job readiness: 1 = Very poor, 5 = Very good.", rowHeader: "Institution", maxRows: 10, columns: universityReadiness,
        },
        {
          id: "B14", type: "ratingGrid", label: "How would you rate the recent graduates you have hired on each of these skills?", scale: skillScale,
          items: [
            "Knowledge of their subject area", "Written and spoken communication", "Computer and digital skills",
            "Critical thinking and problem solving", "Teamwork", "Work ethic and punctuality", "Initiative and creativity",
            "Practical experience",
          ],
        },
        {
          id: "B15", type: "multi", label: "How do you usually find graduate candidates?",
          options: [
            "Newspaper or online advertisements", "Social media", "Recruitment agencies", "University career offices",
            "Interns who are later employed", "Referrals from staff or partners", "Walk in applications",
          ],
        },
        {
          id: "B16", type: "single", label: "What is the minimum qualification you require for an entry level professional post?",
          options: ["Certificate", "Diploma or HND", "Bachelor degree", "Master degree", "It depends on the post"],
        },
        { id: "B17", type: "number", label: "What is the typical monthly starting pay for a new graduate? (Optional)", unit: "SLE", min: 0, decimal: true },
        {
          id: "B18", type: "single", label: "Of the graduates you hired in the last two years, what share are still with you after 12 months?",
          options: [...retentionShares, "We did not hire graduates in that period"],
        },
        { id: "B19", type: "single", label: "Did you have graduate level vacancies that stayed unfilled in the last 12 months?", options: yesNo, inline: true },
        { id: "B19_count", type: "number", label: "How many?", min: 0, showIf: { question: "B19", anyOf: ["Yes"] } },
        {
          id: "B19_reason", type: "single", label: "Main reason", other: true, showIf: { question: "B19", anyOf: ["Yes"] },
          options: [
            "Too few qualified applicants", "Applicants lacked the skills needed", "Pay expectations were too high",
            "Posts were in locations applicants did not want",
          ],
        },
        {
          id: "B20", showIf: { question: "B12", test: "equal", anyOf: ["0"] }, type: "multi", label: "If you did not hire any graduates in the last 12 months, why not?", other: true,
          options: [
            "No vacancies", "Cost of graduate salaries", "Preference for experienced workers",
            "Concerns about the quality of graduates",
          ],
        },
        { id: "B21", type: "single", label: "Does the organisation offer internships or attachments to university students?", options: ["Yes, every year", "Yes, occasionally", "No"] },
        {
          id: "B21_count", type: "number", label: "Number of students taken in the last 12 months", min: 0,
          showIf: { question: "B21", anyOf: ["Yes, every year", "Yes, occasionally"] },
        },
        { id: "B22", type: "single", label: "Does the organisation have a formal partnership with any university?", options: yesNo, inline: true },
        { id: "B22_name", type: "single", list: "universities", other: true, label: "Name of the university", showIf: { question: "B22", anyOf: ["Yes"] } },
        { id: "B23", type: "text", multiline: true, label: "Which universities produce the best prepared graduates? Name up to three and say briefly why." },
        { id: "B24", type: "single", label: "Over the next 12 months, how do you expect your recruitment of graduates to change?", options: [...recruitmentOutlook, "We will not recruit graduates"] },
        { id: "B25", type: "text", multiline: true, label: "What should universities change so that graduates are better prepared for your business?" },
        { id: "B26", type: "single", label: "May CAER-SL contact you to verify the figures above?", options: yesNo, inline: true },
        { id: "B26_contact", type: "text", inputType: "contact", prefill: "email", label: "Phone number or email address", showIf: { question: "B26", anyOf: ["Yes"] } },
      ],
    },
  ],
};

import {
  degreeImportance, maleFemaleTotal, recruitmentOutlook, regions, retentionShares, skillScale,
  universityReadiness, yesNo, yesPartlyNo,
} from "../options";
import type { SeedSection } from "../types";

export const sectionD: SeedSection = {
  section: "government-employers",
  parts: [
    {
      title: "About your institution",
      questions: [
        { id: "D1", type: "text", label: "Name of Ministry, Department or Agency" },
        {
          id: "D2", type: "single", label: "What type of body is it?", other: true,
          options: ["Ministry", "Department", "Agency", "Commission", "State owned enterprise or parastatal", "Local council"],
        },
        { id: "D3", type: "single", label: "In which region is the head office located?", options: regions },
        {
          id: "D4", type: "single", label: "What is your position?", other: true,
          options: ["Permanent Secretary or Director General", "Director of Human Resources", "Human Resource or Establishment Officer"],
        },
        {
          id: "D5", type: "table", label: "How many staff does the institution have at present?", rowHeader: "Item",
          columns: maleFemaleTotal, rows: ["All staff", "Staff holding a university degree"],
        },
        { id: "D6", type: "single", label: "Does the institution have a human resource unit that keeps recruitment records?", options: yesNo, inline: true },
        { id: "D7", type: "single", label: "How important is a university degree for entry level professional posts?", options: degreeImportance },
        { id: "D8", type: "rating", label: "How would you rate the job readiness of graduates who join your institution?", low: "Very poor", high: "Very good" },
        { id: "D9", type: "text", multiline: true, label: "In your own words, what is the main difficulty in recruiting suitably qualified graduates into public service?" },
      ],
    },
    {
      title: "Recruiting graduates",
      questions: [
        {
          id: "D10", type: "table", label: "How many graduates were appointed in the last 12 months?", rowHeader: "Type of appointment",
          columns: maleFemaleTotal, totalRow: true,
          rows: ["Permanent and pensionable", "Contract", "Internship, youth service or attachment", "Temporary or casual"],
        },
        {
          id: "D11", showIf: { question: "D10", test: "more", anyOf: ["0"] }, type: "multi", label: "Through which routes were these graduates recruited?", other: true,
          options: [
            "Public Service Commission or Human Resource Management Office", "Direct recruitment by the institution",
            "Donor or project funded recruitment", "Transfer from another Ministry, Department or Agency",
            "National service or youth employment scheme",
          ],
        },
        { id: "D12_approved", type: "number", label: "How many graduate level posts were approved for recruitment in the last 12 months?", min: 0 },
        {
          id: "D12_filled", showIf: { question: "D12_approved", test: "more", anyOf: ["0"] }, type: "number", label: "How many of those posts were filled?", min: 0,
          atMost: { question: "D12_approved", message: "Posts filled can't be more than posts approved." },
        },
        {
          id: "D13", showIf: { question: "D12_filled", test: "belowLimit", anyOf: [] }, type: "multi", label: "If some posts were not filled, what were the reasons?", other: true,
          options: [
            "Recruitment freeze or budget limit", "Slow approval process", "Too few qualified applicants",
            "Pay and conditions were not attractive", "Posts were in locations applicants did not want",
          ],
        },
        {
          id: "D14", showIf: { question: "D10", test: "more", anyOf: ["0"] }, type: "table", label: "Which universities did most of your recent graduate recruits come from, and how ready for work were they?",
          help: "Job readiness: 1 = Very poor, 5 = Very good.", rowHeader: "Institution", maxRows: 10,
          columns: universityReadiness.map((c) => (c.id === "number" ? { ...c, label: "Number recruited" } : c)),
        },
        {
          id: "D15", type: "ratingGrid", label: "How would you rate recently recruited graduates on each of these skills?", scale: skillScale,
          items: [
            "Knowledge of their subject area", "Report writing and communication", "Policy and data analysis",
            "Computer and digital skills", "Integrity and professionalism", "Teamwork", "Leadership potential",
          ],
        },
        { id: "D16", type: "single", label: "Does the institution host students for internships or attachments?", options: yesNo, inline: true },
        { id: "D16_hosted", type: "number", label: "Number hosted in the last 12 months", min: 0, showIf: { question: "D16", anyOf: ["Yes"] } },
        {
          id: "D16_employed", type: "number", label: "Number later employed", min: 0, showIf: { question: "D16", anyOf: ["Yes"] },
          atMost: { question: "D16_hosted", message: "This can't be more than the number hosted." },
        },
        { id: "D17", type: "single", label: "Does the institution have a formal arrangement with any university, such as an agreement on training or research?", options: yesNo, inline: true },
        { id: "D17_name", type: "single", list: "universities", other: true, label: "Name of the university", showIf: { question: "D17", anyOf: ["Yes"] } },
        { id: "D18", type: "single", label: "Of the graduates appointed in the last three years, what share are still with the institution after two years?", options: [...retentionShares, "Not known"] },
        { id: "D19", type: "single", label: "Over the next 12 months, how do you expect graduate recruitment to change?", options: [...recruitmentOutlook, "No recruitment is expected because of budget limits"] },
        { id: "D20", type: "text", multiline: true, label: "Which fields of study does the institution need most in new graduates?" },
        { id: "D21", type: "single", label: "Can the institution share anonymous recruitment or establishment records (without staff names) to support these figures?", options: yesPartlyNo, inline: true },
        { id: "D22", type: "text", multiline: true, label: "What should universities do to prepare graduates better for public service?" },
      ],
    },
  ],
};

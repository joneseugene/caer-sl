import { regions, skillScale, yesNo } from "../options";
import type { SeedSection } from "../types";

export const sectionE: SeedSection = {
  section: "families",
  parts: [
    {
      title: "About you",
      questions: [
        { id: "E1", type: "single", label: "What is your gender?", options: ["Male", "Female", "Prefer not to say"], inline: true },
        { id: "E2", type: "single", label: "What is your age group?", options: ["18 to 24", "25 to 34", "35 to 44", "45 to 54", "55 and above"], inline: true },
        { id: "E3", type: "single", label: "In which region do you live?", options: regions },
        { id: "E4", type: "text", label: "Which district and community do you live in?" },
        {
          id: "E5", type: "single", label: "What is the highest level of education you have completed?",
          options: ["No formal education", "Primary", "Secondary", "Technical or vocational", "Bachelor degree or HND", "Postgraduate degree"],
        },
        {
          id: "E6", type: "single", label: "What is your main occupation?", other: true,
          options: ["Employed in government", "Employed in a private business", "Self employed, trader or farmer", "Student", "Unemployed", "Retired"],
        },
        { id: "E7", type: "single", label: "Do you have a child, relative or close friend who is in university or has graduated?", options: yesNo, inline: true },
        { id: "E8", type: "single", label: "How would you describe job opportunities for young people in Sierra Leone today?", options: ["Very good", "Good", "Fair", "Poor", "Very poor"], inline: true },
        { id: "E9", type: "rating", label: "How much do you trust universities in Sierra Leone to prepare students for work?", low: "No trust", high: "Complete trust" },
        {
          id: "E10", type: "multi", label: "Where do you get information about universities?",
          options: [
            "Radio", "Television", "Newspapers", "Social media", "Family and friends", "School teachers or counsellors",
            "University websites or visits", "I do not get such information",
          ],
          exclusive: ["I do not get such information"],
        },
      ],
    },
    {
      title: "Graduates you know",
      questions: [
        { id: "E11", type: "single", label: "Before today, had you heard of a national ranking of universities?", options: yesNo, inline: true },
        { id: "E12_graduates", showIf: { question: "E7", anyOf: ["Yes"] }, type: "number", label: "How many graduates are in your household or close family?", min: 0, max: 200 },
        {
          id: "E12_working", showIf: { question: "E12_graduates", test: "more", anyOf: ["0"] }, type: "number", label: "Of these, how many are in work now?", min: 0, max: 200,
          atMost: { question: "E12_graduates", message: "This can't be more than the number of graduates." },
        },
        {
          id: "E13", type: "single", label: "Among the graduates you know personally, how many found work within one year of graduating?",
          options: ["Most of them", "About half", "Few of them", "None of them", "I do not know any graduates"],
        },
        {
          id: "E14", type: "single", label: "How long does a typical graduate wait before finding work?",
          options: ["Less than 6 months", "6 to 12 months", "One to two years", "More than two years", "I do not know"],
        },
        {
          id: "E15", type: "multi", label: "What are the main reasons graduates struggle to find work?", maxChoices: 3, other: true, help: "Tick up to three.",
          options: [
            "Too few jobs in the economy", "University courses do not match what employers need", "Lack of work experience",
            "Lack of connections", "Favouritism or corruption in recruitment", "Weak skills", "Low pay offered",
            "No money to start a business",
          ],
        },
        {
          id: "E16", type: "single", label: "Which area offers graduates the best chance of work?",
          options: ["Government", "Private companies", "Self employment or own business", "Non governmental or international organisations", "Working abroad"],
        },
        {
          id: "E17", type: "ratingGrid", label: "How well is each of these groups doing to help graduates get jobs?", scale: skillScale,
          items: ["Universities", "Government", "Private businesses", "Civil society organisations and NGOs", "Families and communities"],
        },
        { id: "E18", type: "text", multiline: true, label: "Which universities produce the most employable graduates? Name up to three." },
        {
          id: "E19", type: "single", label: "Would a university's graduate employment record influence your choice of university for yourself or a family member?",
          options: ["Yes, definitely", "Probably", "Unlikely", "No"], inline: true,
        },
        {
          id: "E20", type: "multi", label: "Which information would you most want to see in a university ranking?", maxChoices: 3, help: "Tick up to three.",
          options: [
            "Graduate employment rate", "Quality of teaching", "Cost of fees", "Research output", "Campus facilities",
            "Student safety and welfare", "Opportunities for internships",
          ],
        },
        { id: "E21", type: "single", label: "Should universities be required to publish their graduate employment figures every year?", options: ["Yes", "No", "Not sure"], inline: true },
        { id: "E22", type: "text", multiline: true, label: "What would you suggest to help more graduates find work?" },
      ],
    },
  ],
};

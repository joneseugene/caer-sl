import { regions, skillScale, yesNo } from "../options";
import type { Questionnaire } from "../types";

export const sectionC: Questionnaire = {
  section: "graduates",
  parts: [
    {
      title: "About you and your studies",
      questions: [
        { id: "C1", type: "text", inputType: "tel", label: "Telephone number (optional)", help: "Used only for follow up if you agree." },
        { id: "C2", type: "single", label: "What is your gender?", options: ["Male", "Female"], inline: true },
        { id: "C3", type: "single", label: "What is your age group?", options: ["Under 25", "25 to 29", "30 to 34", "35 to 44", "45 and above"], inline: true },
        { id: "C4", type: "single", label: "In which region do you live now?", options: [...regions, "Outside Sierra Leone"] },
        { id: "C5", type: "text", label: "Which university did you graduate from?" },
        { id: "C6", type: "text", label: "What was your faculty and programme of study?" },
        { id: "C7", type: "single", label: "What level of qualification did you obtain?", options: ["Higher National Diploma or Diploma", "Bachelor degree", "Master degree", "Doctorate"] },
        { id: "C8", type: "number", label: "In what year did you graduate?", min: 1950, max: 2100 },
        { id: "C9", type: "single", label: "What was your final grade?", options: ["First class", "Second class upper", "Second class lower", "Third class or pass", "Not classified"] },
        { id: "C10", type: "single", label: "Did you complete an internship or industrial attachment while studying?", options: yesNo, inline: true },
        { id: "C11", type: "rating", label: "Overall, how satisfied are you with the education you received?", low: "Very dissatisfied", high: "Very satisfied" },
      ],
    },
    {
      title: "Your work since graduating",
      questions: [
        {
          id: "C12", type: "single", label: "What is your main activity at present?", other: true,
          options: [
            "Employed full time by an employer", "Employed part time by an employer", "Self employed or running my own business",
            "Internship, trainee or volunteer position", "Further study", "Unemployed and looking for work",
            "Not working and not looking for work",
          ],
        },
        {
          id: "C13", type: "single", label: "How long after graduation did you start your first job or business?",
          options: ["Before I graduated", "Less than 3 months", "3 to 6 months", "7 to 12 months", "More than 12 months", "I have not yet found work"],
        },
        {
          id: "C14", type: "single", label: "If you are working, in which sector?", other: true,
          options: [
            "Education", "Health", "Agriculture", "Banking, finance and insurance", "Trade and retail",
            "Telecommunications and ICT", "Mining", "Public service (police, military, fire force, prisons)", "Civil service",
            "Non governmental or international organisation",
          ],
        },
        {
          id: "C15", type: "single", label: "Who is your employer?",
          options: [
            "Ministry, Department or Agency of government", "Private company", "Non governmental or international organisation",
            "School or university", "My own business", "Family business", "Employer outside Sierra Leone",
          ],
        },
        { id: "C16", type: "text", label: "What is your job title, and who is your employer? (Optional)" },
        { id: "C17", type: "single", label: "What type of contract do you have?", options: ["Permanent", "Fixed term", "Casual or daily", "No written contract", "Not applicable"] },
        { id: "C18", type: "single", label: "How closely is your work related to what you studied?", options: ["Directly related", "Partly related", "Not related"], inline: true },
        { id: "C19", type: "single", label: "Was a university degree needed to get your job?", options: ["Required", "Helpful but not required", "Not needed"], inline: true },
        { id: "C20", type: "number", label: "What is your approximate monthly earning? (Optional)", unit: "SLE", min: 0, decimal: true },
        {
          id: "C21", type: "single", label: "How did you find your first job?", other: true,
          options: [
            "Advertisement", "Family or personal contacts", "Internship that turned into a job", "University career office",
            "Recruitment agency", "Social media or online job site", "Government recruitment process", "I started my own business",
          ],
        },
        { id: "C22", type: "number", label: "How many different employers have you worked for since graduating?", min: 0, max: 100 },
        {
          id: "C23", type: "table", label: "If you are unemployed, please answer the following.", rowHeader: "Item",
          columns: [{ id: "answer", label: "Answer", type: "number" }],
          rows: ["Months spent looking for work", "Applications sent", "Interviews attended"],
        },
        {
          id: "C24", type: "multi", label: "What are the main reasons you have not found work?", maxChoices: 3, other: true,
          help: "Tick up to three.",
          options: [
            "Too few vacancies", "Lack of work experience", "Lack of connections", "My skills do not match what employers want",
            "Pay offered is too low", "No capital to start a business", "Jobs are in places I cannot move to",
            "Unfair treatment in recruitment", "Not applicable, I am working",
          ],
          exclusive: ["Not applicable, I am working"],
        },
        { id: "C25", type: "single", label: "Did your university help you find work?", options: ["Yes, a lot", "Yes, a little", "No", "The university has no such service"] },
        {
          id: "C26", type: "ratingGrid", label: "How well did your university prepare you in each of these areas?", scale: skillScale,
          items: [
            "Knowledge of my subject", "Practical and technical skills", "Written and spoken communication",
            "Computer and digital skills", "Problem solving", "Teamwork", "Starting a business", "Career guidance",
          ],
        },
        { id: "C27", type: "single", label: "Since graduating, have you left Sierra Leone for work or study?", options: ["Yes, for work", "Yes, for study", "No"], inline: true },
        { id: "C28", type: "single", label: "Would you recommend your university to a student choosing where to study?", options: ["Yes", "No", "Not sure"], inline: true },
        { id: "C28_reason", type: "text", label: "Give a short reason" },
        { id: "C29", type: "text", multiline: true, label: "What one change would do the most to improve the job prospects of graduates from your university?" },
        { id: "C30", type: "single", label: "May CAER-SL contact you again for a follow up survey?", options: yesNo, inline: true },
        { id: "C30_contact", type: "text", label: "Phone number or email address", showIf: { question: "C30", anyOf: ["Yes"] } },
      ],
    },
  ],
};

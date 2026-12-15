import type { IconName } from "@/components/ui/icon";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";

/**
 * The wording of each part of the public website, and the text it starts with.
 * Admins change it in Website content; a part they never saved shows what is here.
 */

export type HeroContent = { eyebrow: string; headline: string; highlight: string; intro: string };

/** Each audience keeps its picture, so there are always these six, in this order. */
export const audienceIds = ["student", "parent", "graduate", "employer", "university", "government"] as const;
export type AudienceId = (typeof audienceIds)[number];
export type Audience = {
  icon: IconName;
  label: string;
  title: string;
  point1: string;
  point2: string;
  point3: string;
  actionLabel: string;
  actionHref: string;
};
export type AudiencesContent = { heading: string; intro: string; items: Audience[] };

export type Programme = { icon: IconName; title: string; body: string; actionLabel: string; actionHref: string };
export type FocusArea = { icon: IconName; title: string; body: string };
export type WorkContent = { heading: string; programmes: Programme[]; focusHeading: string; focusAreas: FocusArea[] };

export type Pillar = { icon: IconName; name: string; question: string; weight: number };
export type RankingContent = { heading: string; intro: string; promiseHeading: string; promises: { text: string }[]; pillars: Pillar[] };

export type Step = { icon: IconName; title: string; body: string };
export type StepsContent = { heading: string; items: Step[] };

export type EventsContent = { heading: string; intro: string };
export type PartnersContent = { heading: string };
export type SurveyBannerContent = { heading: string; text: string; buttonLabel: string };
export type ContactContent = { address: string; email: string; phone: string };
export type FaqContent = { heading: string; intro: string; items: { question: string; answer: string }[] };
export type TestimonialsContent = { heading: string };
export type TeamContent = { heading: string; intro: string };
export type ContactPageContent = { heading: string; intro: string; thanks: string };

export type SiteContent = {
  hero: HeroContent;
  audiences: AudiencesContent;
  work: WorkContent;
  ranking: RankingContent;
  steps: StepsContent;
  events: EventsContent;
  testimonials: TestimonialsContent;
  partners: PartnersContent;
  faq: FaqContent;
  surveyBanner: SurveyBannerContent;
  team: TeamContent;
  contactPage: ContactPageContent;
  contact: ContactContent;
};
export type SectionKey = keyof SiteContent;

const takeSurvey = { actionHref: routes.survey };

export const defaults: SiteContent = {
  hero: {
    eyebrow: siteConfig.fullName,
    headline: "Evidence for better education in Sierra Leone",
    highlight: "Sierra Leone",
    intro:
      "CAER-SL ranks universities, follows graduates into work, and researches rights, climate and access to learning, so every learner gets a fair chance.",
  },
  audiences: {
    heading: "What's in it for you?",
    intro: "Tell us who you are.",
    items: [
      {
        icon: "book",
        label: "Student",
        title: "Choose your university with facts, not rumours",
        point1: "You'll see universities side by side",
        point2: "You'll know where teaching is strong",
        point3: "You'll see where graduates find work",
        actionLabel: "What we measure",
        actionHref: `${routes.survey}#ranking`,
      },
      {
        icon: "family",
        label: "Parent",
        title: "Help your child make the right choice",
        point1: "You'll get clear results, with no jargon",
        point2: "You'll see where students finish their studies",
        point3: "You'll see who supports rural and disadvantaged students",
        actionLabel: "Share your view",
        ...takeSurvey,
      },
      {
        icon: "graduate",
        label: "Graduate",
        title: "Your story can open doors for others",
        point1: "Tell us how work has been since you finished",
        point2: "Help show which universities lead to jobs",
        point3: "We report your answers without your name",
        actionLabel: "Tell your story",
        ...takeSurvey,
      },
      {
        icon: "briefcase",
        label: "Employer",
        title: "Know what a degree really tells you",
        point1: "You'll recruit with more confidence",
        point2: "Tell universities which skills you need",
        point3: "Rate how ready graduates are for work",
        actionLabel: "Have your say",
        ...takeSurvey,
      },
      {
        icon: "university",
        label: "University",
        title: "See where you stand, and how to improve",
        point1: "You'll get a private scorecard of your own",
        point2: "You'll be compared with institutions like yours",
        point3: "You'll know the rules before scoring starts",
        actionLabel: "Send your figures",
        ...takeSurvey,
      },
      {
        icon: "government",
        label: "Policymaker",
        title: "Put resources where they work best",
        point1: "You'll have one clear picture of the whole sector",
        point2: "You'll have figures that were independently checked",
        point3: "You'll follow progress year by year",
        actionLabel: "Talk to us",
        actionHref: routes.contact,
      },
    ],
  },
  work: {
    heading: "What we do",
    programmes: [
      {
        icon: "award",
        title: "National University Ranking",
        body: "We believe that universities in Sierra Leone should be assessed against credible national, regional and international indicators. Through our university ranking initiative, we seek to promote academic excellence, institutional accountability and competitiveness, while encouraging our universities to meet standards comparable to those of their counterparts across Africa and the rest of the world.",
        actionLabel: "How we rank",
        actionHref: `${routes.survey}#ranking`,
      },
      {
        icon: "trendUp",
        title: "Graduate Employment Survey",
        body: "We go beyond counting the number of university graduates produced each year. We generate credible data on graduates' post-university experiences, including employment, self-employment, entrepreneurship and further studies. Our aim is to provide reliable evidence on graduate employability, inform education and labour market policies, and help universities align their programmes with the changing demands of the economy.",
        actionLabel: "Take the survey",
        ...takeSurvey,
      },
    ],
    focusHeading: "We also work on",
    focusAreas: [
      {
        icon: "scale",
        title: "Economic, Social and Cultural Rights research",
        body: "We conduct research and generate credible evidence on Economic, Social and Cultural Rights (ESCR). Our work examines access to and the enjoyment of fundamental rights, including education, healthcare, decent work, adequate housing, social security and other essential conditions for human dignity and development.",
      },
      {
        icon: "leaf",
        title: "Climate change education and advocacy",
        body: "We recognise that the climate crisis poses a serious threat to humanity and sustainable development. We therefore place climate change education and advocacy at the centre of our activities, promoting environmental awareness, climate literacy, youth participation and community-led climate action.",
      },
      {
        icon: "family",
        title: "Access to education",
        body: "We work with government institutions, development partners and other stakeholders to promote equitable access to quality education for every child, irrespective of geographical location, disability, gender or economic background. We advocate for inclusive educational opportunities that leave no child behind.",
      },
      {
        icon: "bulb",
        title: "Strengthening quality in the education system",
        body: "We collaborate with government institutions, educational authorities and development partners to strengthen the quality of education and promote learning environments that respond to the demands of the twenty-first century. Our work includes advocating for safe and well-equipped science learning facilities, digitally literate teachers and learners, improved teaching standards, and the integration of relevant skills and technologies into the education system.",
      },
    ],
  },
  // From the national ranking framework (SL-NURF). Say "will" for what depends on the first ranking.
  ranking: {
    heading: "What makes a good university?",
    intro: "We ask six simple questions. The bigger the share, the more it counts.",
    promiseHeading: "Our promise to you",
    promises: [
      { text: "You can read the rules before scoring starts" },
      { text: "Universities are compared with others like them" },
      { text: "Figures are checked before results come out" },
    ],
    pillars: [
      { icon: "book", name: "Teaching", question: "Are lecturers qualified, and do students finish?", weight: 25 },
      { icon: "bulb", name: "Research", question: "Does it create new knowledge and ideas?", weight: 20 },
      { icon: "briefcase", name: "Jobs and community", question: "Do graduates find work and help the country?", weight: 20 },
      { icon: "university", name: "Management and facilities", question: "Is it well run, with good labs and libraries?", weight: 15 },
      { icon: "family", name: "Fair access", question: "Is everyone welcome and supported?", weight: 10 },
      { icon: "globe", name: "Global links", question: "Does it work with universities abroad?", weight: 10 },
    ],
  },
  steps: {
    heading: "From your answers to the ranking",
    items: [
      { icon: "clipboard", title: "You tell us", body: "Universities, graduates and employers share their facts." },
      { icon: "shield", title: "We check", body: "A sample from every university is independently audited." },
      { icon: "chart", title: "We score", body: "Every measure gets a mark from 0 to 100." },
      { icon: "award", title: "Everyone sees", body: "Results go public. Each university also gets its own scorecard." },
    ],
  },
  events: {
    heading: "Past events",
    intro: "Workshops, launches and meetings we have held or taken part in.",
  },
  testimonials: { heading: "What people say" },
  partners: { heading: "Our partners" },
  faq: {
    heading: "Questions people ask",
    intro: "Can't find your answer?",
    items: [
      {
        question: "What is CAER-SL?",
        answer: `${siteConfig.fullName} gathers evidence to improve education in Sierra Leone. We rank universities, follow graduates into work, and research rights, climate and access to learning.`,
      },
      {
        question: "Who can take the survey?",
        answer: "Students, graduates, employers, universities and others with a stake in higher education. Pick who you are on the survey page, and you'll get the questions for you.",
      },
      {
        question: "Do I need an account?",
        answer: "No. You don't need an account to take the survey.",
      },
      {
        question: "How is the ranking worked out?",
        answer: "Each university gets a mark from 0 to 100 on every measure. The marks are weighted by pillar and added up. See \"What makes a good university?\" on this page for the pillars and their weights.",
      },
    ],
  },
  surveyBanner: {
    heading: "Your answers make the ranking fair",
    text: "You don't need an account. Pick who you are and begin.",
    buttonLabel: "Take the survey",
  },
  team: {
    heading: "Our team",
    intro: "The people behind CAER-SL.",
  },
  contactPage: {
    heading: "Contact us",
    intro: "Questions about the survey, the ranking or working with us? Send us a message and we'll reply by email.",
    thanks: "Thank you. We've received your message and will reply by email soon.",
  },
  contact: {
    address: siteConfig.contact.address,
    email: siteConfig.contact.email,
    phone: siteConfig.contact.phone,
  },
};

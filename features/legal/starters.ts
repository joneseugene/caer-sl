import type { RichNode } from "@/lib/rich-text";
import type { LegalKind } from "./documents";

/**
 * Where the editor starts before anything is written. These describe how the
 * site works today. What only CAER-SL can decide is marked "[Add …]", and
 * a text can't be published while one of those is left.
 */

const text = (words: string): RichNode[] => [{ type: "text", text: words }];
const p = (words: string): RichNode => ({ type: "paragraph", content: text(words) });
const h = (words: string): RichNode => ({ type: "heading", attrs: { level: 2 }, content: text(words) });
const list = (...items: string[]): RichNode => ({ type: "bulletList", content: items.map((item) => ({ type: "listItem", content: [p(item)] })) });
const doc = (...content: RichNode[]): RichNode => ({ type: "doc", content });

export const starters: Record<LegalKind, RichNode> = {
  terms: doc(
    p("These terms apply when you take part in a survey run by the Centre for Academic Excellence and Research, Sierra Leone (CAER-SL)."),
    h("Taking part"),
    list(
      "Taking part is voluntary. You can stop at any time before you submit.",
      "You can complete each section once with the same email address.",
      "You must be [Add the minimum age] or older to take part.",
    ),
    h("Your answers"),
    list(
      "Please answer truthfully and as fully as you can.",
      "If you answer for an organisation, you confirm that you are allowed to share its information.",
      "Figures from institutions may be checked against supporting records.",
      "You can't change your answers on this site after you submit them.",
    ),
    h("How we use the results"),
    p("CAER-SL uses the answers for the survey, the national university ranking and related research. We own the reports and rankings we publish."),
    h("Using this site"),
    p("Don't try to disrupt this site, to send answers on someone else's behalf without permission, or to reach information that isn't meant for you."),
    h("Changes to these terms"),
    p("If we change these terms, we publish a new version here. The version you agreed to is kept with your response."),
    h("Law"),
    p("[Add which country's law applies, and how disputes are settled]"),
    h("Contact"),
    p("[Add who to contact about these terms]"),
  ),
  privacy: doc(
    p("This policy explains what the Centre for Academic Excellence and Research, Sierra Leone (CAER-SL) does with your information when you take part in a survey."),
    h("What we collect"),
    list(
      "The answers you give. Some questions may ask for details such as a name or an organisation.",
      "A scrambled code made from your email address. It tells us when an address has already been used. We don't keep the address itself unless you leave it in an answer.",
      "When you agreed to our terms and this policy, and which versions you saw.",
    ),
    h("On your device"),
    list(
      "One cookie remembers that you started a survey, and the email address you began with. It lasts up to 6 hours.",
      "Your unfinished answers are saved in your browser until you submit them.",
    ),
    h("Why we use it"),
    p("We use your information for the survey, the national university ranking and related research only."),
    h("Who can see it"),
    p("CAER-SL staff, and reviewers we choose, can read the responses. They are stored with an online database provider. [Add the names of any other organisations that receive the information]"),
    h("What we publish"),
    p("We report the answers of graduates and citizens without their names. Figures from institutions may be published as part of the ranking."),
    h("How long we keep it"),
    p("[Add how long responses are kept]"),
    h("Your choices"),
    p("[Add how people can ask to see, correct or delete their information]"),
    h("Changes to this policy"),
    p("If we change this policy, we publish a new version here. The version you agreed to is kept with your response."),
    h("Contact"),
    p("[Add who to contact about privacy]"),
  ),
};

/** The first "[Add …]" that still needs an answer. */
export const findGap = (words: string) => words.match(/\[Add [^\]]*\]/)?.[0];

import type {
  NumberQuestion,
  RatingQuestion,
  SectionInfo,
  ShowIf,
  TableQuestion,
  TextQuestion,
} from "../questionnaire/types";

/**
 * How the original questionnaire is written down. `npm run db:seed:survey` puts
 * it in the database; after that, the database is what counts.
 */
type Seeded<Q> = Omit<Q, "number" | "active" | "role" | "required" | "options" | "openRows"> & {
  /** e.g. "A6", or "A14_year" for one of several questions numbered A14. */
  id: string;
  showIf?: ShowIf;
};

type SeedBase = { id: string; label: string; help?: string; showIf?: ShowIf };

export type SeedQuestion =
  | Seeded<TextQuestion>
  | Seeded<NumberQuestion>
  | Seeded<RatingQuestion>
  | (SeedBase & { type: "single"; options: readonly string[]; other?: boolean; inline?: boolean })
  /** One university from the list admins keep. */
  | (SeedBase & { type: "single"; list: "universities"; other: true })
  | (SeedBase & {
      type: "multi";
      options: readonly string[];
      other?: boolean;
      maxChoices?: number;
      exclusive?: readonly string[];
    })
  | (SeedBase & { type: "ratingGrid"; items: readonly string[]; scale: readonly string[] })
  /** Leave `rows` out for rows the respondent adds. */
  | (Seeded<TableQuestion> & { rows?: readonly string[] });

export type SeedSection = {
  section: string;
  parts: readonly { title: string; questions: readonly SeedQuestion[] }[];
};

export type SeedSectionInfo = Omit<SectionInfo, "active">;

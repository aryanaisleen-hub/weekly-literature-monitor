export type PaperStatus = "saved" | "cited" | "ignore" | "read later";

export type AiSummary = {
  researchQuestion: string;
  dataMethods: string;
  keyFindings: string;
  relationToAcp: string;
  recommendedSection: string;
};

export type LiteratureItem = {
  id: string;
  title: string;
  authors: string[];
  journal: string;
  publicationDate: string;
  doi?: string;
  abstract: string;
  aiSummary?: AiSummary;
  relevanceScore: number;
  tags: string[];
  recommendedSection: string;
  link: string;
  source: string;
  status: PaperStatus;
};

export type LiteratureData = {
  generatedAt: string;
  days: number;
  items: LiteratureItem[];
};

export type AppConfig = {
  time_windows: {
    default_days: number;
    options: number[];
  };
  journals_whitelist: string[];
  query_groups: Record<string, string[]>;
  tags: Record<string, string[]>;
  recommended_sections: Record<string, string[]>;
};

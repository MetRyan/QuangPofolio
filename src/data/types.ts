export type ProjectTextField =
  | "title"
  | "subtitle"
  | "role"
  | "category"
  | "description"
  | "longDescription"
  | "location"
  | "date";

export type ActivityTextField = "label" | "title" | "description" | "galleryLabel";

export interface ProjectContent {
  id: number;
  title: string;
  subtitle: string;
  role: string;
  category: string;
  description: string;
  longDescription: string;
  location: string;
  date: string;
  /** Cover image on homepage */
  imageUrl: string;
  /** Folder under /assets/projects/ for gallery (e.g. "greenbio") */
  imageFolder: string;
  /** Max numbered images 1.jpg..N.jpg */
  maxImages: number;
  hidden: boolean;
  /** Organization / company the project was done at (e.g. "Startup Vietnam Foundation (SVF)") */
  organization?: string;
  /** English version of the text fields (optional). Empty = show Vietnamese. */
  en?: Partial<Record<ProjectTextField | "organization", string>>;
}

export interface CuratedMomentsContent {
  label: string;
  title: string;
  folder: string;
  maxImages: number;
  /** Image numbers to hide (1-based) */
  hiddenImages: number[];
}

export interface ActivityContent {
  id: string;
  label: string;
  title: string;
  description: string;
  galleryLabel: string;
  folder: string;
  maxImages: number;
  hidden: boolean;
  /** English version of the text fields (optional). Empty = show Vietnamese. */
  en?: Partial<Record<ActivityTextField, string>>;
}

export interface EducationItem {
  id: string;
  period: string;
  institution: string;
  detail: string;
  hidden: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  company: string;
  description: string;
  hidden: boolean;
}

export interface AboutContent {
  educationTitleMain: string;
  educationTitleEm: string;
  education: EducationItem[];
  experienceTitleMain: string;
  experienceTitleEm: string;
  experience: ExperienceItem[];
}

export interface LeadershipProgramItem {
  id: string;
  title: string;
  desc: string;
  hidden: boolean;
}

export interface LeadershipContent {
  hidden: boolean;
  label: string;
  title: string;
  missionTitle: string;
  missionText: string;
  rolesTitle: string;
  roles: string[];
  programsTitle: string;
  programs: LeadershipProgramItem[];
  galleryLabel: string;
  folder: string;
  maxImages: number;
  hiddenImages: number[];
}

export interface BeyondWorkspaceContent {
  titleMain: string;
  titleEm: string;
  subtitle: string;
  leadership: LeadershipContent;
}

export type AwardTextField = "title" | "issuer" | "description";

export interface AwardItem {
  id: string;
  year: string;
  title: string;
  issuer: string;
  description: string;
  /** Folder under /assets/projects/ with 1.jpg, 2.jpg... (optional) */
  folder: string;
  maxImages: number;
  hidden: boolean;
  en?: Partial<Record<AwardTextField, string>>;
}

export interface SiteSettings {
  /** Small tag next to the name in the top menu (e.g. "SVF"). Empty = hidden. */
  brandTag: string;
  heroBadgeLabel: string;
  heroBadgeValue: string;
  heroBadgeHidden: boolean;
  /** Opening screen with rotating photo rings (shown once per visit) */
  introEnabled: boolean;
  /** Small photos used in the opening rings (picked in random order) */
  introImages: string[];
  /** How many activity cards to show before "See more" */
  activitiesPreviewCount: number;
  en?: Partial<Record<"heroBadgeLabel" | "heroBadgeValue", string>>;
}

export type SkillTextField = "title" | "summary" | "detail";

export interface SkillItem {
  id: string;
  title: string;
  /** One short line shown by default */
  summary: string;
  /** Longer text shown after "See more" */
  detail: string;
  hidden: boolean;
  /** Show inside this experience card (e.g. "exp-svf"). Empty = show under the skill tags. */
  experienceId?: string;
  en?: Partial<Record<SkillTextField, string>>;
}

export interface SkillsContent {
  hidden: boolean;
  /** Short skill tags (Vietnamese) */
  chips: string[];
  /** Same tags in English, same order (optional) */
  chipsEn: string[];
  items: SkillItem[];
}

export interface SiteContent {
  site: SiteSettings;
  skills: SkillsContent;
  awards: AwardItem[];
  projects: ProjectContent[];
  curatedMoments: CuratedMomentsContent;
  activities: ActivityContent[];
  about: AboutContent;
  beyondWorkspace: BeyondWorkspaceContent;
}

export const CONTENT_STORAGE_KEY = "quang_portfolio_content_v2";
export const ADMIN_AUTH_KEY = "quang_portfolio_admin_auth";

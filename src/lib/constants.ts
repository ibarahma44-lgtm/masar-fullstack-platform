export const DISCIPLINES = [
  "Illustration",
  "Graphic Design",
  "UI/UX Design",
  "Photography",
  "Video & Motion",
  "Writing",
  "Music & Sound",
  "Acting & Theatre",
] as const;

export const OPPORTUNITY_TYPES = {
  JOB: "Job",
  INTERNSHIP: "Internship",
  FREELANCE: "Freelance",
  OPEN_CALL: "Open call",
} as const;

export const AVAILABILITY = {
  OPEN: "Open to work",
  LIMITED: "Limited availability",
  UNAVAILABLE: "Not available",
} as const;

export const APPLICATION_STATUS = {
  PENDING: "Pending",
  SHORTLISTED: "Shortlisted",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
} as const;

export const ORG_SIZES = ["1-10", "11-50", "51-200", "201-1000", "1000+"] as const;

export const PAGE_SIZE = 9;

import * as z from "zod";
import { DISCIPLINES, ORG_SIZES } from "@/lib/constants";

const optionalUrl = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/.test(v), { error: "Enter a full link starting with https://" });

export const SignupSchema = z.object({
  name: z.string().trim().min(2, { error: "Name must be at least 2 characters." }).max(80),
  email: z.email({ error: "Enter a valid email address." }).trim().toLowerCase(),
  password: z
    .string()
    .min(8, { error: "At least 8 characters." })
    .regex(/[a-zA-Z]/, { error: "At least one letter." })
    .regex(/[0-9]/, { error: "At least one number." }),
  role: z.enum(["TALENT", "ORGANIZATION"], { error: "Choose how you will use Masar." }),
});

export const LoginSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Enter your password." }),
});

export const TalentProfileSchema = z.object({
  headline: z.string().trim().min(4, { error: "Add a short headline." }).max(100),
  bio: z.string().trim().min(20, { error: "Tell people a bit more (at least 20 characters)." }).max(1200),
  discipline: z.enum(DISCIPLINES, { error: "Choose your main discipline." }),
  skills: z.string().trim().max(300),
  city: z.string().trim().min(2, { error: "Add your city." }).max(60),
  country: z.string().trim().min(2, { error: "Add your country." }).max(60),
  remote: z.boolean(),
  availability: z.enum(["OPEN", "LIMITED", "UNAVAILABLE"]),
  yearsExperience: z.coerce.number<string>().int().min(0).max(60),
  website: optionalUrl,
});

export const OrganizationProfileSchema = z.object({
  name: z.string().trim().min(2, { error: "Add your organization's name." }).max(100),
  industry: z.string().trim().min(2, { error: "Add your industry." }).max(60),
  about: z.string().trim().min(20, { error: "Describe your organization (at least 20 characters)." }).max(1200),
  city: z.string().trim().min(2, { error: "Add your city." }).max(60),
  country: z.string().trim().min(2, { error: "Add your country." }).max(60),
  size: z.enum(ORG_SIZES, { error: "Choose a team size." }),
  website: optionalUrl,
});

export const WorkSchema = z.object({
  title: z.string().trim().min(2, { error: "Add a title." }).max(100),
  description: z.string().trim().min(10, { error: "Describe the work (at least 10 characters)." }).max(800),
  category: z.string().trim().min(2, { error: "Add a category, e.g. Poster or Short film." }).max(40),
  year: z.coerce.number<string>().int().min(1950).max(new Date().getFullYear() + 1),
  link: optionalUrl,
});

export const OpportunitySchema = z.object({
  title: z.string().trim().min(4, { error: "Add a clear title." }).max(120),
  type: z.enum(["JOB", "INTERNSHIP", "FREELANCE", "OPEN_CALL"], { error: "Choose a type." }),
  discipline: z.enum(DISCIPLINES, { error: "Choose a discipline." }),
  description: z.string().trim().min(30, { error: "Describe the opportunity (at least 30 characters)." }).max(3000),
  requirements: z.string().trim().max(1500),
  city: z.string().trim().max(60),
  remote: z.boolean(),
  compensation: z.string().trim().max(80),
  deadline: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), { error: "Enter a valid date." }),
});

export const ApplicationSchema = z.object({
  message: z
    .string()
    .trim()
    .min(20, { error: "Write a short message (at least 20 characters)." })
    .max(1500),
});

/** Shape returned by every form action, consumed by useActionState. */
export type FormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
  ok?: boolean;
  values?: Record<string, string>;
} | undefined;

export function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && k !== "password") values[k] = v;
  return values;
}

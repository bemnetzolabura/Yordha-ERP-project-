import { z } from "zod";
import siteJson from "@/config/site.json";

const siteLogoSchema = z.object({
  src: z.string().min(1),
  icon192: z.string().min(1),
  icon512: z.string().min(1),
  appleTouch: z.string().min(1),
});

const siteConfigSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  logoAlt: z.string().min(1),
  logo: siteLogoSchema,
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  locale: z.string().min(2),
});

export const SITE = siteConfigSchema.parse(siteJson);
export type SiteConfig = z.infer<typeof siteConfigSchema>;

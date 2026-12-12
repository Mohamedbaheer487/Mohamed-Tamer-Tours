import { z } from "zod";
import { routing } from "@/i18n/routing";

const text = (max: number) => z.string().trim().max(max).optional().default("");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal(""));

/** Shared validation for the inquiry form (client) and the server action. Error messages are translation keys. */
export const inquirySchema = z
  .object({
    package: z.enum(["standard", "upgrade", "custom"]),
    dateFrom: isoDate,
    dateTo: isoDate,
    datesFlexible: z.boolean().default(false),
    travelers: z.coerce.number().int().min(1, "travelers").max(30, "travelers"),
    fullName: z.string().trim().min(2, "required").max(120),
    email: z.string().trim().max(200).email("email"),
    phoneCode: z.string().trim().regex(/^\+\d{1,4}$/).optional().or(z.literal("")),
    phone: z.string().trim().regex(/^[\d\s()-]{5,20}$/, "phone").optional().or(z.literal("")),
    country: z.string().trim().regex(/^[A-Z]{2}$/).optional().or(z.literal("")),
    hotel: text(300),
    dietary: text(1000),
    accessibility: text(1000),
    requests: text(3000),
    contactMethod: z.enum(["whatsapp", "email"]),
    contactLanguage: z.string().max(10).optional().default(""),
    locale: z.enum(routing.locales),
    consent: z.literal(true, { message: "consent" }),
    // Anti-spam
    website: z.string().max(0).optional().default(""), // honeypot: must stay empty
    startedAt: z.number().int(),
  })
  .superRefine((v, ctx) => {
    if (!v.datesFlexible && !v.dateFrom) ctx.addIssue({ code: "custom", path: ["dateFrom"], message: "dates" });
    if (v.dateFrom && v.dateTo && v.dateTo < v.dateFrom) ctx.addIssue({ code: "custom", path: ["dateTo"], message: "dateOrder" });
    if (v.contactMethod === "whatsapp" && !v.phone) ctx.addIssue({ code: "custom", path: ["phone"], message: "phone" });
  });

export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryData = z.output<typeof inquirySchema>;

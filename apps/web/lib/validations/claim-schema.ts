
import { z } from "zod";

export const claimSchema = z.object({
  customerName: z.string().trim().min(2, "Name must have at least 2 characters"),

  email: z.email("Enter a valid email address"),

  phone: z.string().trim().min(7, "Enter a valid phone number"),

  policyNumber: z.string().trim().min(5, "Policy number is required"),

  hospitalName: z.string().trim().min(2, "Hospital name is required"),

  hospitalCity: z.string().trim().min(2, "Hospital city is required"),

  diagnosis: z.string().trim().min(2, "Diagnosis is required"),

  admissionDate: z.iso.date("Enter a valid admission date"),

  dischargeDate: z.iso.date("Enter a valid discharge date"),

  claimAmount: z.number().positive("Claim amount must be greater than zero"),
}).refine(
  (data) => data.dischargeDate >= data.admissionDate,
  {
    message: "Discharge date cannot be before admission date",
    path: ["dischargeDate"],
  }
);

export type CreateClaimInput = z.infer<typeof claimSchema>;

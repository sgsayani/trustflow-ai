
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import {
  claimSchema,
  type CreateClaimInput,
} from "@/lib/validations/claim-schema";
import { apiRequest } from "@/lib/api";
const initialForm = {
  customerName: "",
  email: "",
  phone: "",
  policyNumber: "",
  hospitalName: "",
  hospitalCity: "",
  diagnosis: "",
  admissionDate: "",
  dischargeDate: "",
  claimAmount: "",
};

type FormValues = typeof initialForm;
type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

export default function CreateClaimPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormValues>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  function handleChange(field: FieldName, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSuccess(false);
  }

  // function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  //   event.preventDefault();

  //   const result = claimSchema.safeParse({
  //     ...form,
  //     claimAmount: Number(form.claimAmount),
  //   });

  //   if (!result.success) {
  //     const fieldErrors: FormErrors = {};

  //     for (const issue of result.error.issues) {
  //       const field = issue.path[0] as FieldName;

  //       if (!fieldErrors[field]) {
  //         fieldErrors[field] = issue.message;
  //       }
  //     }

  //     setErrors(fieldErrors);
  //     setSuccess(false);
  //     return;
  //   }

  //   setErrors({});
  //   setSuccess(true);

  //   // Demo only: validation succeeds, but the claim
  //   // is not persisted until backend integration.
  //   console.log("Validated claim:", result.data);
  // }




  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setApiError("");

    const result = claimSchema.safeParse({
      ...form,
      claimAmount: Number(form.claimAmount),
    });

    if (!result.success) {
      const fieldErrors: FormErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0] as FieldName;

        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);
      setSuccess(false);
      return;
    }

    const organizationId =
      process.env.NEXT_PUBLIC_ORGANIZATION_ID;

    if (!organizationId) {
      setApiError("Organization configuration is missing.");
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const data = result.data;

      await apiRequest("/claims", {
        method: "POST",
        body: JSON.stringify({
          claimNumber: `CLM-${new Date().getFullYear()}-${Date.now()}`,
          policyNumber: data.policyNumber,
          customerName: data.customerName,
          customerEmail: data.email,
          customerPhone: data.phone,
          hospitalName: data.hospitalName,
          hospitalCity: data.hospitalCity,
          diagnosis: data.diagnosis,
          admissionDate: data.admissionDate || undefined,
          dischargeDate: data.dischargeDate || undefined,
          claimAmount: data.claimAmount,
          organizationId,
        }),
      });

      setSuccess(true);

      setTimeout(() => {
        router.push("/claims");
        router.refresh();
      }, 1000);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Unable to create claim.",
      );
    } finally {
      setLoading(false);
    }
  }


  function renderField(
    name: FieldName,
    label: string,
    type = "text",
    placeholder = ""
  ) {
    return (
      <div>
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <input
          id={name}
          type={type}
          value={form[name]}
          onChange={(event) =>
            handleChange(name, event.target.value)
          }
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
        />

        {errors[name] && (
          <p className="mt-1 text-xs text-rose-600">
            {errors[name]}
          </p>
        )}
      </div>
    );
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-4xl space-y-6">

        <Link
          href="/claims"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-cyan-700"
        >
          <ArrowLeft size={17} />
          Back to Claims
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Create New Claim
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Register a new health insurance claim.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6"
        >
          {/* Customer details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 font-semibold text-slate-900">
              1. Customer Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {renderField("customerName", "Customer Name", "text", "Enter full name")}
              {renderField("email", "Email Address", "email", "name@example.com")}
              {renderField("phone", "Phone Number", "tel", "Enter phone number")}
              {renderField("policyNumber", "Policy Number", "text", "POL-HEALTH-1004")}
            </div>
          </section>

          {/* Hospital details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 font-semibold text-slate-900">
              2. Hospital Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {renderField("hospitalName", "Hospital Name", "text", "Enter hospital name")}
              {renderField("hospitalCity", "Hospital City", "text", "Enter city")}
            </div>
          </section>

          {/* Treatment details */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 font-semibold text-slate-900">
              3. Treatment Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {renderField("diagnosis", "Diagnosis", "text", "Enter diagnosis")}
              {renderField("admissionDate", "Admission Date", "date")}
              {renderField("dischargeDate", "Discharge Date", "date")}
              {renderField("claimAmount", "Claim Amount (USD)", "number", "Enter amount")}
            </div>
          </section>

          {/* {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="font-semibold text-emerald-800">
                Validation successful!
              </p>
              <p className="mt-1 text-sm text-emerald-700">
                Your form data is valid. This demo does not save the
                claim yet; backend integration is our next step.
              </p>
            </div>
          )} */}

          {apiError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {apiError}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push("/claims")}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            {/* <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyan-700"
            >
              <Save size={17} />
              Validate Claim
            </button> */}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {loading ? "Saving Claim..." : "Create Claim"}
            </button>
          </div>
        </form>

        <div className="flex items-start gap-3 rounded-xl border border-cyan-100 bg-cyan-50 p-4">
          <ShieldCheck size={20} className="shrink-0 text-cyan-700" />
          <p className="text-xs leading-5 text-cyan-800">
            TrustFlow AI supports claim preparation and review.
            Claim approval and rejection remain human decisions.
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}

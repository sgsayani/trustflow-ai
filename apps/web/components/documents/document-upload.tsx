
"use client";

import { useState } from "react";
import { Upload, FileText, AlertCircle, CheckCircle2 } from "lucide-react";

interface UploadedDocument {
  id: string;
  fileName: string;
  documentType: string;
  status: string;
}

interface DocumentUploadProps {
  claimId: string;
  onUploaded: (document: UploadedDocument) => void;
}

const documentTypes = [
  { value: "CLAIM_FORM", label: "Claim Form" },
  { value: "MEDICAL_REPORT", label: "Medical Report" },
  { value: "HOSPITAL_BILL", label: "Hospital Bill" },
  { value: "PRESCRIPTION", label: "Prescription" },
  { value: "IDENTITY_PROOF", label: "Identity Proof" },
  { value: "POLICY_DOCUMENT", label: "Policy Document" },
  { value: "OTHER", label: "Other" },
];

export default function DocumentUpload({
  claimId,
  onUploaded,
}: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("OTHER");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      setError("Please select a document.");
      return;
    }

    const organizationId = process.env.NEXT_PUBLIC_ORGANIZATION_ID;

    if (!organizationId) {
      setError("Organization configuration is missing.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);

      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

      const response = await fetch(
        `${apiBaseUrl}/documents/${encodeURIComponent(
          claimId
        )}/upload?organizationId=${encodeURIComponent(organizationId)}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(
          Array.isArray(result?.message)
            ? result.message.join(", ")
            : result?.message || `Upload failed (${response.status})`
        );
      }

      const uploadedDocument: UploadedDocument = await response.json();

      onUploaded(uploadedDocument);

      setFile(null);
      setDocumentType("OTHER");

      const fileInput = document.getElementById(
        "claim-document-file"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      setSuccess("Document uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Document upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-cyan-50 p-2 text-cyan-600">
          <Upload size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">
            Upload Claim Document
          </h2>
          <p className="text-xs text-slate-500">
            Upload supporting insurance documents.
          </p>
        </div>
      </div>

      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label
            htmlFor="document-type"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Document Type
          </label>

          <select
            id="document-type"
            value={documentType}
            onChange={(event) => setDocumentType(event.target.value)}
            disabled={uploading}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          >
            {documentTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="claim-document-file"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Select File
          </label>

          <div className="rounded-lg border-2 border-dashed border-slate-200 p-5 text-center">
            <FileText className="mx-auto mb-2 text-slate-400" size={28} />

            <input
              id="claim-document-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
              onChange={(event) =>
                setFile(event.target.files?.[0] ?? null)
              }
              disabled={uploading}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-cyan-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-cyan-700"
            />

            <p className="mt-2 text-xs text-slate-400">
              PDF, PNG or JPEG · Maximum 10 MB
            </p>
          </div>

          {file && (
            <p className="mt-2 text-xs text-slate-600">
              Selected: {file.name}
            </p>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-rose-600">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <CheckCircle2 size={16} />
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={!file || uploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={16} />
          {uploading ? "Uploading..." : "Upload Document"}
        </button>
      </form>
    </section>
  );
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  FileImage,
  File,
  Search,
  RefreshCw,
  AlertCircle,
  FolderOpen,
  Clock,
  CheckCircle2,
  Upload,
  X,
} from "lucide-react";

import DashboardShell from "@/components/layout/dashboard-shell";
import { apiRequest } from "@/lib/api";
import DocumentAIAnalysis from "@/components/documents/document-ai-analysis";
interface ClaimOption {
  id: string;
  claimNumber: string;
}

interface Document {
  id: string;
  fileName: string;
  storageKey: string;
  mimeType: string;
  fileSize: number;
  documentType: string;
  status: string;
  claimId: string;
  claimNumber?: string;
  createdAt: string;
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

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [claims, setClaims] = useState<ClaimOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showUpload, setShowUpload] = useState(false);
  const [selectedClaimId, setSelectedClaimId] = useState("");
  const [documentType, setDocumentType] = useState("MEDICAL_REPORT");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  const organizationId = process.env.NEXT_PUBLIC_ORGANIZATION_ID;

  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

  // Fetch claims and their documents
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      if (!organizationId) {
        throw new Error("Organization configuration is missing.");
      }

      const claimData = await apiRequest<ClaimOption[]>(
        `/claims?organizationId=${encodeURIComponent(organizationId)}`
      );

      setClaims(claimData);

      const results = await Promise.all(
        claimData.map(async (claim) => {
          const data = await apiRequest<Document[]>(
            `/documents/${encodeURIComponent(
              claim.id
            )}?organizationId=${encodeURIComponent(organizationId)}`
          );

          return data.map((document) => ({
            ...document,
            claimNumber: claim.claimNumber,
          }));
        })
      );

      setDocuments(results.flat());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Upload document
  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setUploadError("");
    setUploadSuccess("");

    if (!selectedClaimId) {
      setUploadError("Please select a claim.");
      return;
    }

    if (!selectedFile) {
      setUploadError("Please select a file.");
      return;
    }

    if (!organizationId) {
      setUploadError("Organization configuration is missing.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("documentType", documentType);

      const apiBaseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

      const response = await fetch(
        `${apiBaseUrl}/documents/${encodeURIComponent(
          selectedClaimId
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

      setUploadSuccess("Document uploaded successfully!");

      setSelectedFile(null);
      setDocumentType("MEDICAL_REPORT");

      const fileInput = document.getElementById(
        "document-upload-input"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchDocuments();

      setTimeout(() => {
        setShowUpload(false);
        setUploadSuccess("");
      }, 1000);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Document upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const filteredDocuments = documents.filter((document) => {
    const matchesSearch =
      document.fileName.toLowerCase().includes(search.toLowerCase()) ||
      document.documentType.toLowerCase().includes(search.toLowerCase()) ||
      (document.claimNumber ?? "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" || document.status === filter;

    return matchesSearch && matchesFilter;
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <FileImage size={20} />;
    if (mimeType === "application/pdf") return <FileText size={20} />;
    return <File size={20} />;
  };

  return (
    <DashboardShell>
      <div className="space-y-7">

        {/* Header */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <FolderOpen className="text-cyan-600" size={25} />
              <h1 className="text-2xl font-bold text-slate-900">
                Documents
              </h1>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Manage and monitor insurance claim documents.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchDocuments}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={() => {
                setShowUpload(!showUpload);
                setUploadError("");
                setUploadSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
            >
              <Upload size={16} />
              Upload Document
            </button>
          </div>
        </div>

        {/* Upload form */}

        {showUpload && (
          <section className="rounded-xl border border-cyan-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Upload New Document
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Select a claim and upload its supporting document.
                </p>
              </div>

              <button
                onClick={() => setShowUpload(false)}
                disabled={uploading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close upload form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">

              <div className="grid gap-4 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select Claim
                  </label>

                  <select
                    value={selectedClaimId}
                    onChange={(e) => setSelectedClaimId(e.target.value)}
                    disabled={uploading}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
                  >
                    <option value="">Choose a claim</option>

                    {claims.map((claim) => (
                      <option key={claim.id} value={claim.id}>
                        {claim.claimNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Document Type
                  </label>

                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    disabled={uploading}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
                  >
                    {documentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select File
                </label>

                <div className="rounded-lg border-2 border-dashed border-slate-200 p-5 text-center">
                  <FileText
                    className="mx-auto mb-2 text-slate-400"
                    size={28}
                  />

                  <input
                    id="document-upload-input"
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                    onChange={(e) =>
                      setSelectedFile(e.target.files?.[0] ?? null)
                    }
                    disabled={uploading}
                    className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-cyan-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-cyan-700"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    PDF, PNG or JPEG · Maximum 10 MB
                  </p>

                  {selectedFile && (
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>
              </div>

              {uploadError && (
                <p className="flex items-center gap-2 text-sm text-rose-600">
                  <AlertCircle size={16} />
                  {uploadError}
                </p>
              )}

              {uploadSuccess && (
                <p className="flex items-center gap-2 text-sm text-emerald-600">
                  <CheckCircle2 size={16} />
                  {uploadSuccess}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={uploading || !selectedFile || !selectedClaimId}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload size={16} />
                  {uploading ? "Uploading..." : "Upload Document"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Summary cards */}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Documents</p>
              <FileText className="text-cyan-600" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {documents.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Submitted</p>
              <CheckCircle2 className="text-emerald-600" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {documents.filter((d) => d.status === "SUBMITTED").length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Under Verification</p>
              <Clock className="text-amber-600" size={20} />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {documents.filter(
                (d) => d.status === "UNDER_VERIFICATION"
              ).length}
            </p>
          </div>
        </div>

        {/* Document table */}

        <section className="flex max-h-[75vh] min-h-[450px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">        
<div className="flex shrink-0 flex-col justify-between gap-4 border-b border-slate-100 bg-white p-5 md:flex-row md:items-center">          <div>
            <h2 className="font-semibold text-slate-900">
              All Documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Documents associated with your organization's claims.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-cyan-500 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="UNDER_VERIFICATION">Under Verification</option>
              <option value="VERIFIED">Verified</option>
              <option value="FLAGGED">Flagged</option>
            </select>
          </div>
        </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading documents...
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 p-8 text-sm text-rose-600">
              <AlertCircle size={20} />
              {error}
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="p-12 text-center">
              <FolderOpen
                size={36}
                className="mx-auto mb-3 text-slate-300"
              />
              <p className="font-medium text-slate-700">
                No documents found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Upload a document against a claim to see it here.
              </p>
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full text-left text-sm">
<thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase text-slate-500">                  <tr>
                    <th className="px-5 py-4">Document</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Size</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Uploaded</th>
                    <th className="px-5 py-4">Claim</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {filteredDocuments.map((document) => (
                    <>
                      <tr key={document.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-cyan-50 p-2 text-cyan-600">
                              {getFileIcon(document.mimeType)}
                            </div>
                            <span className="font-medium text-slate-800">
                              {document.fileName}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {document.documentType.replaceAll("_", " ")}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {formatSize(document.fileSize)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                            {document.status.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {formatDate(document.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <Link
                            href={`/claims/${document.claimId}`}
                            className="text-xs font-medium text-cyan-700 hover:underline"
                          >
                            {document.claimNumber ?? "View Claim"}
                          </Link>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 whitespace-nowrap">
                            <a
                              href={`${apiBaseUrl}/documents/${encodeURIComponent(
                                document.id
                              )}/file?organizationId=${encodeURIComponent(
                                organizationId!
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-cyan-700 hover:underline"
                            >
                              Preview
                            </a>

                            <a
                              href={`${apiBaseUrl}/documents/${encodeURIComponent(
                                document.id
                              )}/file?organizationId=${encodeURIComponent(
                                organizationId!
                              )}&download=true`}
                              className="text-xs font-semibold text-emerald-700 hover:underline"
                            >
                              Download
                            </a>
                          </div>
                        </td>
                      </tr>

                      <tr key={`${document.id}-ai`} className="border-b border-slate-100">
                        <td colSpan={7} className="px-5 pb-4 pt-0">
                          <div className="w-full min-w-0">
                            <DocumentAIAnalysis
                              documentId={document.id}
                              fileName={document.fileName}
                              organizationId={organizationId!}
                              apiBaseUrl={apiBaseUrl}
                            />
                          </div>
                        </td>
                      </tr>
                    </>
                  ))}

                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}


"use client";

import { useState } from "react";
import {
  BrainCircuit,
  FileSearch,
  ScanText,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
} from "lucide-react";

interface DocumentAIAnalysisProps {
  documentId: string;
  fileName: string;
  organizationId: string;
  apiBaseUrl: string;
}

type AnalysisType = "extract" | "classify" | "structured";

interface AnalysisResult {
  [key: string]: unknown;
}

export default function DocumentAIAnalysis({
  documentId,
  fileName,
  organizationId,
  apiBaseUrl,
}: DocumentAIAnalysisProps) {
  const [loading, setLoading] = useState<AnalysisType | null>(null);

  const [results, setResults] = useState<{
    extract?: AnalysisResult;
    classify?: AnalysisResult;
    structured?: AnalysisResult;
  }>({});

  const [error, setError] = useState("");

  const [expanded, setExpanded] = useState(false);

  // Individual result section visibility
  const [sectionVisibility, setSectionVisibility] = useState({
    classification: true,
    structured: true,
    extractedText: true,
  });

  const toggleSection = (section: keyof typeof sectionVisibility) => {
    setSectionVisibility((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  const runAnalysis = async (type: AnalysisType) => {
    setLoading(type);
    setError("");

    const endpoint =
      type === "extract"
        ? "extract"
        : type === "classify"
          ? "classify"
          : "structured-extract";

    try {
      const response = await fetch(
        `${apiBaseUrl}/documents/${encodeURIComponent(
          documentId
        )}/${endpoint}?organizationId=${encodeURIComponent(
          organizationId
        )}`,
        { method: "POST" }
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            `Analysis failed (${response.status})`
        );
      }

      setResults((previous) => ({
        ...previous,
        [type]: responseData,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed."
      );
    } finally {
      setLoading(null);
    }
  };

  const renderValue = (value: unknown): string => {
    if (value === null || value === undefined || value === "") {
      return "Not available";
    }

    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }

    return String(value);
  };

  const formatLabel = (key: string) =>
    key
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  // Support both camelCase and snake_case API response properties.
  const structuredResult = results.structured;

  const structuredData =
    structuredResult?.data ??
    structuredResult?.structuredData;

  const structuredFields =
    structuredData &&
    typeof structuredData === "object" &&
    !Array.isArray(structuredData)
      ? (structuredData as Record<string, unknown>)
      : null;

  const missingFields =
    structuredResult?.missingFields ??
    structuredResult?.missing_fields ??
    [];

  const requiresReview =
    structuredResult?.requiresReview ??
    structuredResult?.requires_review ??
    false;

  const extractedText =
    results.extract?.extractedText ??
    results.extract?.extracted_text;

  const renderSectionHeader = (
    title: string,
    section: keyof typeof sectionVisibility,
    icon: React.ReactNode
  ) => (
    <button
      type="button"
      onClick={() => toggleSection(section)}
      className="flex w-full items-center justify-between gap-3 text-left"
      aria-expanded={sectionVisibility[section]}
    >
      <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        {icon}
        {title}
      </span>

      {sectionVisibility[section] ? (
        <ChevronUp size={18} className="text-slate-400" />
      ) : (
        <ChevronDown size={18} className="text-slate-400" />
      )}
    </button>
  );

  return (
    <div className="mt-3 w-full min-w-0 overflow-hidden rounded-xl border border-cyan-100 bg-cyan-50/40 p-4">
      {/* Main panel header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <BrainCircuit size={18} className="text-cyan-600" />
          AI Document Analysis
        </span>

        {expanded ? (
          <ChevronUp size={18} className="text-slate-500" />
        ) : (
          <ChevronDown size={18} className="text-slate-500" />
        )}
      </button>

      {expanded && (
        <div className="mt-4 min-w-0 space-y-4">
          <p className="text-xs text-slate-500">
            Analyze {fileName} using TrustFlow AI document intelligence.
          </p>

          {/* Analysis buttons */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => runAnalysis("extract")}
              disabled={loading !== null}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 hover:border-cyan-400 disabled:opacity-50"
            >
              {loading === "extract" ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <FileSearch size={15} />
              )}
              Extract Text
            </button>

            <button
              type="button"
              onClick={() => runAnalysis("classify")}
              disabled={loading !== null}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 hover:border-cyan-400 disabled:opacity-50"
            >
              {loading === "classify" ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <ScanText size={15} />
              )}
              Classify
            </button>

            <button
              type="button"
              onClick={() => runAnalysis("structured")}
              disabled={loading !== null}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700 hover:border-cyan-400 disabled:opacity-50"
            >
              {loading === "structured" ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Sparkles size={15} />
              )}
              Extract Fields
            </button>
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Document classification */}
          {results.classify && (
            <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-4">
              {renderSectionHeader(
                "Document Classification",
                "classification",
                <CheckCircle2 size={17} className="text-emerald-600" />
              )}

              {sectionVisibility.classification && (
                <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(results.classify).map(([key, value]) => (
                    <div key={key} className="min-w-0">
                      <p className="text-xs text-slate-400">
                        {formatLabel(key)}
                      </p>

                      <p className="mt-1 break-words text-sm font-medium text-slate-700">
                        {renderValue(value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          
{/* Structured Information */}
{results.structured && (
  <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-5">
    {renderSectionHeader(
      "Structured Information",
      "structured",
      <ClipboardList size={18} className="text-cyan-600" />
    )}

    {sectionVisibility.structured && (
      <div className="mt-5 space-y-5">
        {structuredFields &&
        Object.keys(structuredFields).length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {Object.entries(structuredFields).map(
              ([sectionName, sectionValue]) => {
                const isObject =
                  sectionValue !== null &&
                  typeof sectionValue === "object" &&
                  !Array.isArray(sectionValue);

                const isArray = Array.isArray(sectionValue);

                return (
                  <div
                    key={sectionName}
                    className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <h4 className="mb-4 text-sm font-semibold text-slate-800">
                      {formatLabel(sectionName)}
                    </h4>

                    {isObject ? (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {Object.entries(
                          sectionValue as Record<string, unknown>
                        ).map(([fieldName, fieldValue]) => (
                          <div key={fieldName} className="min-w-0">
                            <p className="text-xs font-medium text-slate-400">
                              {formatLabel(fieldName)}
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold leading-5 text-slate-800">
                              {renderValue(fieldValue)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="break-words text-sm font-semibold text-slate-800">
                        {isArray
                          ? sectionValue.map(renderValue).join(", ")
                          : renderValue(sectionValue)}
                      </p>
                    )}
                  </div>
                );
              }
            )}
          </div>
        ) : (
          <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            No structured information was returned.
          </p>
        )}

        {Array.isArray(missingFields) &&
          missingFields.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-800">
                Missing Information
              </p>
              <p className="mt-2 text-sm text-amber-700">
                {missingFields
                  .map((field) => formatLabel(String(field)))
                  .join(", ")}
              </p>
            </div>
          )}

        {requiresReview === true ? (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle size={17} />
            Human review is required.
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={17} />
            No human review flag returned by the extractor.
          </div>
        )}
      </div>
    )}
  </section>
)}


         
{/* Extracted Text */}
{results.extract && (
  <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-5">
    {renderSectionHeader(
      "Extracted Text",
      "extractedText",
      <FileSearch size={18} className="text-cyan-600" />
    )}

    {sectionVisibility.extractedText && (
      <div className="mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            Text extracted from the uploaded document
          </p>

          <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700">
            PDF Content
          </span>
        </div>

        <div className="max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 px-5 py-5">
          <div className="max-w-4xl">
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-slate-700">
              {renderValue(extractedText)}
            </pre>
          </div>
        </div>
      </div>
    )}
  </section>
)}

        </div>
      )}
    </div>
  );
}

// export { cn } from "cn"

import type { InsuranceClaim } from "@/lib/mock-data/claims";

export function getMissingDocuments(claim: InsuranceClaim) {
  return claim.documents.filter(
    (document) =>
      document.required && document.status === "MISSING"
  );
}

export function getDocumentCompletion(claim: InsuranceClaim) {
  const requiredDocuments = claim.documents.filter(
    (document) => document.required
  );

  if (requiredDocuments.length === 0) return 100;

  const submittedDocuments = requiredDocuments.filter(
    (document) => document.status === "SUBMITTED"
  );

  return Math.round(
    (submittedDocuments.length / requiredDocuments.length) * 100
  );
}

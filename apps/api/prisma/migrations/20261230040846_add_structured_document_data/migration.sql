-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "structuredData" JSONB,
ADD COLUMN     "structuredExtractedAt" TIMESTAMP(3),
ADD COLUMN     "structuredExtractionStatus" TEXT NOT NULL DEFAULT 'PENDING';

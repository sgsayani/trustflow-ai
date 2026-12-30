
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { DocumentType } from "@prisma/client";
import { Express } from "express";

import { readFile } from "fs/promises";
import { resolve } from "path";

// PDF extraction response
interface ExtractionResult {
  file_name: string;
  total_pages: number;
  extracted_text: string;
  pages: {
    page: number;
    text: string;
  }[];
  text_length: number;
  extraction_status: string;
}

// Document classification response
interface ClassificationResult {
  success: boolean;
  document_type: string;
  confidence: number;
  matched_keywords: string[];
  requires_review: boolean;
}

// Structured extraction response
interface StructuredExtractionResult {
  success: boolean;
  data: {
    patient: {
      name: string | null;
      date_of_birth: string | null;
    };
    hospital: {
      name: string | null;
    };
    medical_details: {
      diagnosis: string | null;
    };
    dates: {
      report_date: string | null;
      admission_date: string | null;
      discharge_date: string | null;
    };
  };
  missing_fields: string[];
  requires_review: boolean;
}

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. Upload document
  async uploadDocument(
    claimId: string,
    organizationId: string,
    file: Express.Multer.File,
    documentType: DocumentType,
  ) {
    if (!file) {
      throw new BadRequestException("File is required");
    }

    const claim = await this.prisma.claim.findFirst({
      where: {
        id: claimId,
        organizationId,
      },
    });

    if (!claim) {
      throw new NotFoundException("Claim not found");
    }

    return this.prisma.document.create({
      data: {
        fileName: file.originalname,
        storageKey: file.filename,
        mimeType: file.mimetype,
        fileSize: file.size,
        documentType,
        status: "SUBMITTED",
        extractionStatus: "PENDING",
        structuredExtractionStatus: "PENDING",
        claimId,
      },
    });
  }

  // 2. Get all documents for a claim
  async findByClaim(
    claimId: string,
    organizationId: string,
  ) {
    const claim = await this.prisma.claim.findFirst({
      where: {
        id: claimId,
        organizationId,
      },
    });

    if (!claim) {
      throw new NotFoundException("Claim not found");
    }

    return this.prisma.document.findMany({
      where: {
        claimId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // 3. Find document belonging to an organization
  async findDocumentForOrganization(
    documentId: string,
    organizationId: string,
  ) {
    const document = await this.prisma.document.findFirst({
      where: {
        id: documentId,
        claim: {
          organizationId,
        },
      },
      include: {
        claim: {
          select: {
            id: true,
            organizationId: true,
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return document;
  }

  // 4. Extract PDF text using Python AI engine
  async extractDocument(
    documentId: string,
    organizationId: string,
  ) {
    const document =
      await this.findDocumentForOrganization(
        documentId,
        organizationId,
      );

    if (document.mimeType !== "application/pdf") {
      throw new BadRequestException(
        "Only PDF documents can be processed currently.",
      );
    }

    const filePath = resolve(
      process.cwd(),
      "uploads",
      document.storageKey,
    );

    await this.prisma.document.update({
      where: { id: documentId },
      data: { extractionStatus: "PROCESSING" },
    });

    try {
      const fileBuffer = await readFile(filePath);

      const formData = new FormData();

      const pdfBlob = new Blob(
        [new Uint8Array(fileBuffer)],
        { type: document.mimeType },
      );

      formData.append(
        "file",
        pdfBlob,
        document.fileName,
      );

      const aiEngineUrl =
        process.env.AI_ENGINE_URL ??
        "http://localhost:8000";

      const response = await fetch(
        `${aiEngineUrl}/api/v1/documents/extract`,
        {
          method: "POST",
          body: formData,
          signal: AbortSignal.timeout(60_000),
        },
      );

      if (!response.ok) {
        throw new Error(
          `AI engine returned HTTP ${response.status}`,
        );
      }

      const result =
        (await response.json()) as ExtractionResult;

      if (
        typeof result.extracted_text !== "string" ||
        typeof result.extraction_status !== "string"
      ) {
        throw new Error(
          "Invalid response received from AI engine",
        );
      }

      const updatedDocument =
        await this.prisma.document.update({
          where: { id: documentId },
          data: {
            extractedText: result.extracted_text,
            extractionStatus: result.extraction_status,
            extractedAt: new Date(),
          },
        });

      return {
        documentId: updatedDocument.id,
        fileName: updatedDocument.fileName,
        extractionStatus: updatedDocument.extractionStatus,
        totalPages: result.total_pages,
        textLength: result.text_length,
        extractedText: updatedDocument.extractedText,
      };
    } catch (error) {
      await this.prisma.document.update({
        where: { id: documentId },
        data: { extractionStatus: "FAILED" },
      });

      throw new ServiceUnavailableException(
        error instanceof Error
          ? `Document extraction failed: ${error.message}`
          : "Unable to connect to the AI document processing service.",
      );
    }
  }

  // 5. Classify document using Python AI engine
  async classifyDocument(
    documentId: string,
    organizationId: string,
  ) {
    const document =
      await this.findDocumentForOrganization(
        documentId,
        organizationId,
      );

    if (!document.extractedText?.trim()) {
      throw new BadRequestException(
        "Extract document text before classification.",
      );
    }

    const aiEngineUrl =
      process.env.AI_ENGINE_URL ??
      "http://localhost:8000";

    try {
      const response = await fetch(
        `${aiEngineUrl}/api/v1/documents/classify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            extracted_text: document.extractedText,
          }),
          signal: AbortSignal.timeout(30_000),
        },
      );

      if (!response.ok) {
        throw new Error(
          `AI engine returned HTTP ${response.status}`,
        );
      }

      const result =
        (await response.json()) as ClassificationResult;

      const allowedTypes = Object.values(DocumentType);

      if (
        !result.success ||
        !allowedTypes.includes(
          result.document_type as DocumentType,
        )
      ) {
        throw new Error(
          "Invalid document classification response",
        );
      }

      const detectedType =
        result.document_type as DocumentType;

      const updatedDocument =
        await this.prisma.document.update({
          where: { id: documentId },
          data: {
            documentType: detectedType,
          },
        });

      return {
        documentId: updatedDocument.id,
        fileName: updatedDocument.fileName,
        documentType: updatedDocument.documentType,
        confidence: result.confidence,
        matchedKeywords: result.matched_keywords,
        requiresReview: result.requires_review,
      };
    } catch (error) {
      throw new ServiceUnavailableException(
        error instanceof Error
          ? `Document classification failed: ${error.message}`
          : "Unable to connect to AI classification service.",
      );
    }
  }

  // 6. Extract structured information from document
  async extractStructuredData(
    documentId: string,
    organizationId: string,
  ) {
    const document =
      await this.findDocumentForOrganization(
        documentId,
        organizationId,
      );

    if (!document.extractedText?.trim()) {
      throw new BadRequestException(
        "Extract PDF text before structured extraction.",
      );
    }

    const aiEngineUrl =
      process.env.AI_ENGINE_URL ??
      "http://localhost:8000";

    await this.prisma.document.update({
      where: { id: documentId },
      data: {
        structuredExtractionStatus: "PROCESSING",
      },
    });

    try {
      const response = await fetch(
        `${aiEngineUrl}/api/v1/documents/structured-extract`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            extracted_text: document.extractedText,
          }),
          signal: AbortSignal.timeout(30_000),
        },
      );

      if (!response.ok) {
        throw new Error(
          `AI engine returned HTTP ${response.status}`,
        );
      }

      const result =
        (await response.json()) as StructuredExtractionResult;

      if (
        !result.success ||
        !result.data ||
        typeof result.data !== "object"
      ) {
        throw new Error(
          "Invalid structured extraction response",
        );
      }

      // Save structured JSON in PostgreSQL
      const updatedDocument =
        await this.prisma.document.update({
          where: { id: documentId },
          data: {
            structuredData: result.data,
            structuredExtractionStatus: "SUCCESS",
            structuredExtractedAt: new Date(),
          },
        });

      return {
        documentId: updatedDocument.id,
        fileName: updatedDocument.fileName,
        structuredExtractionStatus:
          updatedDocument.structuredExtractionStatus,
        structuredData: updatedDocument.structuredData,
        missingFields: result.missing_fields,
        requiresReview: result.requires_review,
      };
    } catch (error) {
      await this.prisma.document.update({
        where: { id: documentId },
        data: {
          structuredExtractionStatus: "FAILED",
        },
      });

      throw new ServiceUnavailableException(
        error instanceof Error
          ? `Structured extraction failed: ${error.message}`
          : "Unable to connect to AI structured extraction service.",
      );
    }
  }
}

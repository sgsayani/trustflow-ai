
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

interface ExtractionResult {
  file_name: string;
  total_pages: number;
  extracted_text: string;
  pages: {
    page_number: number;
    text: string;
  }[];
  text_length: number;
  extraction_status: string;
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

    // Verify claim belongs to organization
    const claim = await this.prisma.claim.findFirst({
      where: {
        id: claimId,
        organizationId,
      },
    });

    if (!claim) {
      throw new NotFoundException("Claim not found");
    }

    // Save document metadata
    const document = await this.prisma.document.create({
      data: {
        fileName: file.originalname,
        storageKey: file.filename,
        mimeType: file.mimetype,
        fileSize: file.size,
        documentType,
        status: "SUBMITTED",
        extractionStatus: "PENDING",
        claimId,
      },
    });

    return document;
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

  // 4. Extract text from PDF using Python AI engine
  async extractDocument(
    documentId: string,
    organizationId: string,
  ) {
    // Verify document belongs to organization
    const document =
      await this.findDocumentForOrganization(
        documentId,
        organizationId,
      );

    // Currently support PDF only
    if (document.mimeType !== "application/pdf") {
      throw new BadRequestException(
        "Only PDF documents can be processed currently.",
      );
    }

    // Locate uploaded PDF
    const filePath = resolve(
      process.cwd(),
      "uploads",
      document.storageKey,
    );

    // Update extraction status
    await this.prisma.document.update({
      where: {
        id: documentId,
      },
      data: {
        extractionStatus: "PROCESSING",
      },
    });

    try {
      // Read uploaded PDF
      const fileBuffer = await readFile(filePath);

      // Prepare multipart request
      const formData = new FormData();

      const pdfBlob = new Blob(
        [new Uint8Array(fileBuffer)],
        {
          type: document.mimeType,
        },
      );

      formData.append(
        "file",
        pdfBlob,
        document.fileName,
      );

      // AI engine URL
      const aiEngineUrl =
        process.env.AI_ENGINE_URL ??
        "http://localhost:8000";

      // Call FastAPI extraction endpoint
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

      // Validate extraction response
      if (
        typeof result.extracted_text !== "string" ||
        typeof result.extraction_status !== "string"
      ) {
        throw new Error(
          "Invalid response received from AI engine",
        );
      }

      // Save extracted text and status in PostgreSQL
      const updatedDocument =
        await this.prisma.document.update({
          where: {
            id: documentId,
          },
          data: {
            extractedText: result.extracted_text,
            extractionStatus:
              result.extraction_status,
            extractedAt: new Date(),
          },
        });

      return {
        documentId: updatedDocument.id,
        fileName: updatedDocument.fileName,
        extractionStatus:
          updatedDocument.extractionStatus,
        totalPages: result.total_pages,
        textLength: result.text_length,
        extractedText: updatedDocument.extractedText,
      };
    } catch (error) {
      // Save failure status
      await this.prisma.document.update({
        where: {
          id: documentId,
        },
        data: {
          extractionStatus: "FAILED",
        },
      });

      throw new ServiceUnavailableException(
        error instanceof Error
          ? `Document extraction failed: ${error.message}`
          : "Unable to connect to the AI document processing service.",
      );
    }
  }


async classifyDocument(
  documentId: string,
  organizationId: string,
) {
  // 1. Verify document belongs to this organization
  const document = await this.findDocumentForOrganization(
    documentId,
    organizationId,
  );

  // 2. Make sure PDF extraction has already happened
  if (!document.extractedText?.trim()) {
    throw new BadRequestException(
      "Extract document text before classification.",
    );
  }

  // 3. Call Python classification API
  const aiEngineUrl =
    process.env.AI_ENGINE_URL ?? "http://localhost:8000";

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

    const result = (await response.json()) as {
      success: boolean;
      document_type: string;
      confidence: number;
      matched_keywords: string[];
      requires_review: boolean;
    };

    // 4. Validate classification result
    const allowedTypes = Object.values(DocumentType);

    if (
      !result.success ||
      !allowedTypes.includes(result.document_type as DocumentType)
    ) {
      throw new Error("Invalid document classification response");
    }

    const detectedType = result.document_type as DocumentType;

    // 5. Save detected document type in PostgreSQL
    const updatedDocument = await this.prisma.document.update({
      where: {
        id: documentId,
      },
      data: {
        documentType: detectedType,
      },
    });

    // 6. Return classification details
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

}

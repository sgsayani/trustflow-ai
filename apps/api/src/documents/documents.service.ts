
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { DocumentType } from "@prisma/client";
import { Express } from "express";
import { ForbiddenException } from "@nestjs/common";

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async uploadDocument(
    claimId: string,
    organizationId: string,
    file: Express.Multer.File,
    documentType: DocumentType,
  ) {
    // 1. Validate file
    if (!file) {
      throw new BadRequestException("File is required");
    }

    // 2. Verify claim and organization
    const claim = await this.prisma.claim.findFirst({
      where: {
        id: claimId,
        organizationId,
      },
    });

    if (!claim) {
      throw new NotFoundException("Claim not found");
    }

    // 3. Save document metadata
    const document = await this.prisma.document.create({
      data: {
        fileName: file.originalname,
        storageKey: file.filename,
        mimeType: file.mimetype,
        fileSize: file.size,
        documentType,
        status: "SUBMITTED",
        claimId,
      },
    });

    return document;
  }

  async findByClaim(claimId: string, organizationId: string) {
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
}

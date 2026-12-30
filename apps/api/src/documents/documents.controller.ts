
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  Body,
} from "@nestjs/common";

import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { extname } from "path";

import { DocumentsService } from "./documents.service.js";
import { DocumentType } from "@prisma/client";

import {
  NotFoundException,
  StreamableFile,
} from "@nestjs/common";

import { createReadStream, existsSync, statSync } from "fs";
import { basename, resolve } from "path";

@Controller("documents")
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
  ) {}

  @Post(":claimId/upload")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "./uploads",
        filename: (req, file, callback) => {
          const uniqueName = `${Date.now()}-${Math.round(
            Math.random() * 1e9
          )}${extname(file.originalname)}`;

          callback(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
      fileFilter: (req, file, callback) => {
        const allowedTypes = [
          "application/pdf",
          "image/jpeg",
          "image/png",
        ];

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException(
              "Only PDF, JPEG and PNG files are allowed"
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async uploadDocument(
    @Param("claimId") claimId: string,
    @Query("organizationId") organizationId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body("documentType") documentType: DocumentType,
  ) {
    if (!organizationId) {
      throw new BadRequestException("organizationId is required");
    }

    if (!Object.values(DocumentType).includes(documentType)) {
      throw new BadRequestException("Invalid document type");
    }

    return this.documentsService.uploadDocument(
      claimId,
      organizationId,
      file,
      documentType,
    );
  }

  @Get(":claimId")
  findByClaim(
    @Param("claimId") claimId: string,
    @Query("organizationId") organizationId: string,
  ) {
    if (!organizationId) {
      throw new BadRequestException("organizationId is required");
    }

    return this.documentsService.findByClaim(
      claimId,
      organizationId,
    );
  }


  @Get(":documentId/file")
async getDocumentFile(
  @Param("documentId") documentId: string,
  @Query("organizationId") organizationId: string,
  @Query("download") download?: string,
) {
  if (!organizationId) {
    throw new BadRequestException("organizationId is required");
  }

  const document =
    await this.documentsService.findDocumentForOrganization(
      documentId,
      organizationId,
    );

  const uploadsDirectory = resolve(process.cwd(), "uploads");

  // Reject storage keys containing directory paths.
  if (basename(document.storageKey) !== document.storageKey) {
    throw new BadRequestException("Invalid document storage key");
  }

  const filePath = resolve(
    uploadsDirectory,
    document.storageKey,
  );

  if (!existsSync(filePath)) {
    throw new NotFoundException("Document file not found");
  }

  const safeFileName = document.fileName.replace(/["\r\n]/g, "_");

  return new StreamableFile(createReadStream(filePath), {
    type: document.mimeType,
    length: statSync(filePath).size,
    disposition:
      download === "true"
        ? `attachment; filename="${safeFileName}"`
        : `inline; filename="${safeFileName}"`,
  });
}
@Post(":documentId/extract")
async extractDocument(
  @Param("documentId") documentId: string,
  @Query("organizationId") organizationId: string,
) {
  if (!organizationId) {
    throw new BadRequestException(
      "organizationId is required",
    );
  }

  return this.documentsService.extractDocument(
    documentId,
    organizationId,
  );
}

@Post(":documentId/classify")
async classifyDocument(
  @Param("documentId") documentId: string,
  @Query("organizationId") organizationId: string,
) {
  if (!organizationId) {
    throw new BadRequestException(
      "organizationId is required",
    );
  }

  return this.documentsService.classifyDocument(
    documentId,
    organizationId,
  );
}


@Post(":documentId/structured-extract")
async extractStructuredData(
  @Param("documentId") documentId: string,
  @Query("organizationId") organizationId: string,
) {
  if (!organizationId) {
    throw new BadRequestException(
      "organizationId is required",
    );
  }

  return this.documentsService.extractStructuredData(
    documentId,
    organizationId,
  );
}


}

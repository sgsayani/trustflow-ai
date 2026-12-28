import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from "@nestjs/common";

import { AuditLogsService } from "./audit-logs.service.js";

@Controller("audit-logs")
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  findAll(@Query("organizationId") organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException("organizationId is required");
    }

    return this.auditLogsService.findAll(organizationId);
  }
}
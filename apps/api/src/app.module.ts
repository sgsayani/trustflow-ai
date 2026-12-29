
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ClaimsModule } from './claims/claims.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuditLogsModule } from "./audit-logs/audit-logs.module.js";
import { DocumentsModule } from './documents/documents.module.js';
@Module({
  imports: [
    PrismaModule,
    ClaimsModule,
    AuditLogsModule,
    DocumentsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

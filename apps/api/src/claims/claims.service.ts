
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateClaimDto } from './dto/create-claim.dto.js';

@Injectable()
export class ClaimsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateClaimDto) {
    return this.prisma.claim.create({
      data: {
        claimNumber: dto.claimNumber,
        policyNumber: dto.policyNumber,
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        hospitalName: dto.hospitalName,
        hospitalCity: dto.hospitalCity,
        diagnosis: dto.diagnosis,
        admissionDate: dto.admissionDate
          ? new Date(dto.admissionDate)
          : undefined,
        dischargeDate: dto.dischargeDate
          ? new Date(dto.dischargeDate)
          : undefined,
        claimAmount: dto.claimAmount,
        organizationId: dto.organizationId,
      },
      include: {
        documents: true,
      },
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.claim.findMany({
      where: { organizationId },
      include: { documents: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, organizationId: string) {
    const claim = await this.prisma.claim.findFirst({
      where: { id, organizationId },
      include: { documents: true },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    return claim;
  }

  async update(
    id: string,
    organizationId: string,
    dto: Partial<CreateClaimDto>,
  ) {
    await this.findOne(id, organizationId);

    return this.prisma.claim.update({
      where: { id },
      data: {
        ...dto,
        admissionDate: dto.admissionDate
          ? new Date(dto.admissionDate)
          : undefined,
        dischargeDate: dto.dischargeDate
          ? new Date(dto.dischargeDate)
          : undefined,
      },
    });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);

    return this.prisma.claim.delete({
      where: { id },
    });
  }

  async updateStatus(
  id: string,
  organizationId: string,
  status: import("@prisma/client").ClaimStatus,
) {
  return this.prisma.$transaction(async (tx) => {
    // 1. Find the claim within the organization
    const existingClaim = await tx.claim.findFirst({
      where: {
        id,
        organizationId,
      },
    });

    if (!existingClaim) {
      throw new NotFoundException("Claim not found");
    }

    // 2. Update claim status
    const updatedClaim = await tx.claim.update({
      where: {
        id,
      },
      data: {
        status,
      },
    });

    // 3. Create an audit log
    await tx.auditLog.create({
      data: {
        action: "CLAIM_STATUS_UPDATED",
        entityType: "CLAIM",
        entityId: id,
        organizationId,
        details: {
          previousStatus: existingClaim.status,
          newStatus: status,
        },
      },
    });

    // 4. Return updated claim
    return updatedClaim;
  });
}
}

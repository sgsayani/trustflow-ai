
import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateClaimDto } from './create-claim.dto.js';

export class UpdateClaimDto extends PartialType(
  OmitType(CreateClaimDto, ['organizationId'] as const),
) {}

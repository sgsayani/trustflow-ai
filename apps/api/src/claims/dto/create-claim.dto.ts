import {
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateClaimDto {
  @IsString()
  claimNumber: string;

  @IsString()
  policyNumber: string;

  @IsString()
  customerName: string;

  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @IsOptional()
  @IsString()
  customerPhone?: string;

  @IsString()
  hospitalName: string;

  @IsOptional()
  @IsString()
  hospitalCity?: string;

  @IsString()
  diagnosis: string;

  @IsOptional()
  @IsString()
  admissionDate?: string;

  @IsOptional()
  @IsString()
  dischargeDate?: string;

  @IsNumber()
  @Min(0.01)
  claimAmount: number;

  @IsString()
  organizationId: string;
}

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { ClaimsService } from './claims.service.js';
import { CreateClaimDto } from './dto/create-claim.dto.js';
import { UpdateClaimStatusDto } from './dto/update-claim.dto.js';
@Controller('claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  create(@Body() dto: CreateClaimDto) {
    return this.claimsService.create(dto);
  }

  @Get()
  findAll(@Query('organizationId') organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException('organizationId is required');
    }

    return this.claimsService.findAll(organizationId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query('organizationId') organizationId: string,
  ) {
    if (!organizationId) {
      throw new BadRequestException('organizationId is required');
    }

    return this.claimsService.findOne(id, organizationId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Query('organizationId') organizationId: string,
    @Body() dto: Parameters<ClaimsService['update']>[2],
  ) {
    if (!organizationId) {
      throw new BadRequestException('organizationId is required');
    }

    return this.claimsService.update(id, organizationId, dto);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Query('organizationId') organizationId: string,
  ) {
    if (!organizationId) {
      throw new BadRequestException('organizationId is required');
    }

    return this.claimsService.remove(id, organizationId);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Query('organizationId') organizationId: string,
    @Body() dto: UpdateClaimStatusDto,
  ) {
    if (!organizationId) {
      throw new BadRequestException('organizationId is required');
    }

    return this.claimsService.updateStatus(
      id,
      organizationId,
      dto.status,
    );
  }
}

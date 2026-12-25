import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard';
import { SaleAuthGuard } from './sale-auth.guard';
import { CreateQuotationInput, QuotationsService } from './quotations.service';

@Controller('quotations')
@UseGuards(ApiKeyGuard)
export class QuotationsController {
  constructor(private readonly quotationsService: QuotationsService) {}

  @UseGuards(SaleAuthGuard)
  @Get()
  listAll() {
    return this.quotationsService.findAll();
  }

  @UseGuards(SaleAuthGuard)
  @Post()
  create(@Body() body: CreateQuotationInput) {
    return this.quotationsService.create(body);
  }

  @UseGuards(SaleAuthGuard)
  @Get('renewals')
  listRenewals() {
    return this.quotationsService.listRenewalContracts();
  }

  @UseGuards(SaleAuthGuard)
  @Post('meeting-transcribe')
  transcribeMeeting(
    @Body() body: { audioBase64?: string; fileName?: string; mimeType?: string },
  ) {
    return this.quotationsService.transcribeMeeting(
      body.audioBase64 || '',
      body.fileName || 'meeting.mp3',
      body.mimeType || 'audio/mpeg',
    );
  }
}

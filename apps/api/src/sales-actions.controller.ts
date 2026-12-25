import { Body,Controller,Get,Param,ParseUUIDPipe,Post,Request,UseGuards } from '@nestjs/common';
import { IsBoolean,IsUUID } from 'class-validator';
import { ApiKeyGuard } from './api-key.guard';
import { SaleAuthGuard } from './sale-auth.guard';
import { SalesActionsService } from './sales-actions.service';
type Req = {saleUser:{id:string;organizationId:string}};
class QuoteSentDto {
  @IsUUID() leadId!:string;
  @IsBoolean() consent!:boolean;
}
@Controller('sales-actions')
@UseGuards(ApiKeyGuard,SaleAuthGuard)
export class SalesActionsController {
  constructor(private readonly service: SalesActionsService){}
  @Get('recommendations') recommendations(@Request() req:Req){return this.service.recommendations(req.saleUser.organizationId);}
  @Get('approved') approved(@Request() req:Req){return this.service.approved(req.saleUser.organizationId);}
  @Get('retention') retention(@Request() req:Req){return this.service.retention(req.saleUser.organizationId);}
  @Post('approved/:id/sent') sent(@Request() req:Req,@Param('id',ParseUUIDPipe) id:string,@Body() body:QuoteSentDto){
    return this.service.recordSent(req.saleUser.organizationId,req.saleUser.id,id,body.leadId,body.consent);
  }
  @Post('followups/:id/cancel') cancel(@Request() req:Req,@Param('id',ParseUUIDPipe) id:string){
    return this.service.cancel(req.saleUser.organizationId,id);
  }
}

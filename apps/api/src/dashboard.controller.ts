import { DashboardAiService } from './dashboard-ai.service';
import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard';
import { SaleAuthGuard } from './sale-auth.guard';
import { ManagerGuard } from './manager.guard';
import { DashboardService } from './dashboard.service';

type AuthenticatedRequest = { saleUser: { organizationId: string } };

@Controller('dashboard')
@UseGuards(ApiKeyGuard, SaleAuthGuard, ManagerGuard)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService, private readonly dashboardAi: DashboardAiService) {}
  @Get('overview') getOverview(@Request() req: AuthenticatedRequest) {
    return this.dashboard.getOverview(req.saleUser.organizationId);
  }
  @Get('charts') getCharts(@Request() req: AuthenticatedRequest) {
    return this.dashboard.getCharts(req.saleUser.organizationId);
  }
  @Get('insights') getInsights(@Request() req: AuthenticatedRequest) {
    return this.dashboardAi.getInsights(req.saleUser.organizationId);
  }
}

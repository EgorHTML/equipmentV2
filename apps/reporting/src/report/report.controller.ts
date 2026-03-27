import {
  Controller,
  Get,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RequirePermissions } from 'src/common/auth/permissions.decorator';
import { AppPermission } from 'src/common/auth/permissions.constants';
import { PermissionsGuard } from 'src/common/auth/permissions.guard';
import { QueryUsageReportDto } from './dto/query-usage-report.dto';
import { ReportService } from './report.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(PermissionsGuard)
@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('usage')
  @RequirePermissions(AppPermission.REPORT_READ)
  @ApiOperation({ summary: 'Получить отчет по использованию оборудования' })
  @ApiOkResponse({
    schema: {
      example: {
        items: [
          {
            ticketId: 'INC-2025-0001',
            ticketUrl: 'https://hde.local/tickets/INC-2025-0001',
            executor: 'Иван Петров',
            equipmentName: 'Клавиатура',
            quantity: 2,
            serialNumber: 'SN-001',
            category: 'Периферия',
            company: 'ООО Ромашка',
            department: 'IT',
            status: 'Closed',
            ticketCreatedAt: '2025-04-02T10:30:00.000Z',
          },
        ],
        total: 1,
        page: 1,
        limit: 25,
        summary: { totalQuantity: 2, rowCount: 1 },
      },
    },
  })
  getUsageReport(@Query() query: QueryUsageReportDto) {
    return this.reportService.getUsageReport(query);
  }

  @Get('usage/export')
  @RequirePermissions(AppPermission.REPORT_EXPORT)
  @ApiOperation({
    summary: 'Экспортировать отчет по использованию оборудования в Excel',
  })
  async exportUsageReport(
    @Query() query: QueryUsageReportDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const buffer = await this.reportService.exportUsageReport(query);
    response.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    response.setHeader(
      'Content-Disposition',
      'attachment; filename="equipment-usage-report.xlsx"',
    );

    return new StreamableFile(buffer);
  }
}

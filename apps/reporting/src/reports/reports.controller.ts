import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  @Get()
  @ApiOperation({ summary: 'Проверка маршрутизации reporting service' })
  index() {
    return {
      ok: true,
      service: 'reporting',
      message: 'Reporting service is reachable',
    };
  }

  @Get('health')
  @ApiOperation({ summary: 'Проверка состояния reporting service' })
  health() {
    return {
      ok: true,
      service: 'reporting',
    };
  }
}

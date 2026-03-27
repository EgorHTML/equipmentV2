import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RequirePermissions } from 'src/common/auth/permissions.decorator';
import { AppPermission } from 'src/common/auth/permissions.constants';
import { CreateTicketUsageDto } from './dto/create-ticket-usage.dto';
import { UpdateTicketUsageDto } from './dto/update-ticket-usage.dto';
import { QueryTicketUsageDto } from './dto/query-ticket-usage.dto';
import { TicketEquipmentUsage } from './entity/ticket-equipment-usage.entity';
import { TicketUsageService } from './ticket-usage.service';

@ApiTags('Ticket equipment usages')
@ApiBearerAuth()
@Controller('ticket-usages')
export class TicketUsageController {
  constructor(private readonly ticketUsageService: TicketUsageService) {}

  @Get()
  @RequirePermissions(AppPermission.TICKET_USAGE_READ)
  @ApiOperation({ summary: 'Получить список привязок оборудования к заявкам' })
  findAll(@Query() query: QueryTicketUsageDto) {
    return this.ticketUsageService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions(AppPermission.TICKET_USAGE_READ)
  @ApiOperation({ summary: 'Получить привязку оборудования к заявке по id' })
  @ApiOkResponse({ type: TicketEquipmentUsage })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<TicketEquipmentUsage> {
    return this.ticketUsageService.findOne(id);
  }

  @Post()
  @RequirePermissions(AppPermission.TICKET_USAGE_WRITE)
  @ApiOperation({ summary: 'Привязать оборудование к заявке' })
  @ApiCreatedResponse({ type: TicketEquipmentUsage })
  create(
    @Body() createTicketUsageDto: CreateTicketUsageDto,
  ): Promise<TicketEquipmentUsage> {
    return this.ticketUsageService.create(createTicketUsageDto);
  }

  @Patch(':id')
  @RequirePermissions(AppPermission.TICKET_USAGE_WRITE)
  @ApiOperation({ summary: 'Обновить привязку оборудования к заявке' })
  @ApiOkResponse({ type: TicketEquipmentUsage })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTicketUsageDto: UpdateTicketUsageDto,
  ): Promise<TicketEquipmentUsage> {
    return this.ticketUsageService.update(id, updateTicketUsageDto);
  }

  @Delete(':id')
  @RequirePermissions(AppPermission.TICKET_USAGE_WRITE)
  @ApiOperation({ summary: 'Удалить привязку оборудования к заявке' })
  @ApiOkResponse({ schema: { example: { success: true } } })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ success: true }> {
    await this.ticketUsageService.remove(id);
    return { success: true };
  }
}

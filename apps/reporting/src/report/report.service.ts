import { Inject, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import * as XLSX from 'xlsx';
import { TicketEquipmentUsage } from './entity/ticket-equipment-usage.entity';
import { QueryUsageReportDto } from './dto/query-usage-report.dto';

@Injectable()
export class ReportService {
  constructor(
    @Inject('TENANT_ENTITY_MANAGER')
    private readonly entityManager: EntityManager,
  ) {}

  private get usageRepository() {
    return this.entityManager.getRepository(TicketEquipmentUsage);
  }

  private buildBaseQuery(query: QueryUsageReportDto) {
    const qb = this.usageRepository
      .createQueryBuilder('usage')
      .leftJoinAndSelect('usage.equipment', 'equipment')
      .leftJoinAndSelect('equipment.category', 'category')
      .orderBy('usage.ticket_created_at', 'DESC')
      .addOrderBy('usage.linked_at', 'DESC');

    if (query.dateFrom) {
      qb.andWhere('usage.ticket_created_at >= :dateFrom', {
        dateFrom: query.dateFrom,
      });
    }

    if (query.dateTo) {
      qb.andWhere('usage.ticket_created_at <= :dateTo', {
        dateTo: query.dateTo,
      });
    }

    if (query.equipmentId) {
      qb.andWhere('usage.equipment_id = :equipmentId', {
        equipmentId: query.equipmentId,
      });
    }

    if (query.categoryId) {
      qb.andWhere('equipment.category_id = :categoryId', {
        categoryId: query.categoryId,
      });
    }

    if (query.search) {
      qb.andWhere(
        `(LOWER(usage.ticket_id) LIKE :search
          OR LOWER(COALESCE(equipment.name, '')) LIKE :search
          OR LOWER(COALESCE(equipment.serial_number, '')) LIKE :search
          OR LOWER(COALESCE(usage.company_name, '')) LIKE :search
          OR LOWER(COALESCE(usage.executor_name, '')) LIKE :search)`,
        { search: `%${query.search.toLowerCase()}%` },
      );
    }

    return qb;
  }

  async getUsageReport(query: QueryUsageReportDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;

    const [items, total] = await this.buildBaseQuery(query)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const rows = items.map((item) => ({
      ticketId: item.ticket_id,
      ticketUrl: item.ticket_url,
      executor: item.executor_name,
      equipmentName: item.equipment?.name ?? null,
      quantity: item.quantity_used,
      serialNumber: item.equipment?.serial_number ?? null,
      category: item.equipment?.category?.name ?? null,
      company: item.company_name,
      department: item.department,
      status: item.status,
      ticketCreatedAt: item.ticket_created_at,
    }));

    return {
      items: rows,
      total,
      page,
      limit,
      summary: {
        totalQuantity: rows.reduce((sum, row) => sum + row.quantity, 0),
        rowCount: total,
      },
    };
  }

  async exportUsageReport(query: QueryUsageReportDto): Promise<Buffer> {
    const items = await this.buildBaseQuery(query).getMany();

    const rows = items.map((item) => ({
      'Айди заявки': item.ticket_id,
      'Ссылка на заявку': item.ticket_url ?? '',
      Исполнитель: item.executor_name ?? '',
      'Название оборудования': item.equipment?.name ?? '',
      Количество: item.quantity_used,
      'Серийный номер': item.equipment?.serial_number ?? '',
      Категория: item.equipment?.category?.name ?? '',
      Компания: item.company_name ?? '',
      Департамент: item.department ?? '',
      Статус: item.status ?? '',
      'Дата создания заявки': item.ticket_created_at.toISOString(),
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'report');
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
  }
}

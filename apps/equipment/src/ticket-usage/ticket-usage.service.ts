import {
  Inject,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { TicketEquipmentUsage } from './entity/ticket-equipment-usage.entity';
import { Equipment } from 'src/equipment/entity/equipment.entity';
import { CreateTicketUsageDto } from './dto/create-ticket-usage.dto';
import { UpdateTicketUsageDto } from './dto/update-ticket-usage.dto';
import { QueryTicketUsageDto } from './dto/query-ticket-usage.dto';

@Injectable()
export class TicketUsageService {
  constructor(
    @Inject('TENANT_ENTITY_MANAGER')
    private readonly entityManager: EntityManager,
  ) {}

  private get usageRepository() {
    return this.entityManager.getRepository(TicketEquipmentUsage);
  }

  private get equipmentRepository() {
    return this.entityManager.getRepository(Equipment);
  }

  private async getEquipmentOrFail(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findOne({ where: { id } });
    if (!equipment) {
      throw new NotFoundException('Equipment not found');
    }
    return equipment;
  }

  private async getUsageOrFail(id: string): Promise<TicketEquipmentUsage> {
    const usage = await this.usageRepository.findOne({
      where: { id },
      relations: { equipment: { category: true } },
    });

    if (!usage) {
      throw new NotFoundException('Ticket usage not found');
    }

    return usage;
  }

  private async adjustEquipmentAvailability(
    equipmentId: string,
    delta: number,
  ): Promise<void> {
    if (delta === 0) {
      return;
    }

    const equipment = await this.getEquipmentOrFail(equipmentId);

    if (
      equipment.quantity_total === null ||
      equipment.quantity_available === null
    ) {
      return;
    }

    const nextAvailable = equipment.quantity_available - delta;

    if (nextAvailable < 0) {
      throw new BadRequestException('Not enough equipment quantity available');
    }

    equipment.quantity_available = Math.min(
      equipment.quantity_total,
      nextAvailable,
    );
    await this.equipmentRepository.save(equipment);
  }

  private mapDtoToEntityPayload(dto: CreateTicketUsageDto | UpdateTicketUsageDto) {
    return {
      ticket_id: dto.ticketId,
      ticket_url: dto.ticketUrl ?? null,
      department: dto.department ?? null,
      status: dto.status ?? null,
      quantity_used: dto.quantityUsed,
      ticket_created_at: dto.ticketCreatedAt
        ? new Date(dto.ticketCreatedAt)
        : undefined,
      company_id: dto.company?.id ?? null,
      company_name: dto.company?.name ?? null,
      creator_id: dto.creator?.id ?? null,
      creator_name: dto.creator?.name ?? null,
      creator_email: dto.creator?.email ?? null,
      executor_id: dto.executor?.id ?? null,
      executor_name: dto.executor?.name ?? null,
      executor_email: dto.executor?.email ?? null,
    };
  }

  async create(createTicketUsageDto: CreateTicketUsageDto): Promise<TicketEquipmentUsage> {
    const existingUsage = await this.usageRepository.findOne({
      where: {
        ticket_id: createTicketUsageDto.ticketId,
        equipment_id: createTicketUsageDto.equipmentId,
      },
    });

    if (existingUsage) {
      return this.update(existingUsage.id, createTicketUsageDto);
    }

    await this.adjustEquipmentAvailability(
      createTicketUsageDto.equipmentId,
      createTicketUsageDto.quantityUsed,
    );

    const usage = this.usageRepository.create({
      equipment_id: createTicketUsageDto.equipmentId,
      ...this.mapDtoToEntityPayload(createTicketUsageDto),
    });

    const savedUsage = await this.usageRepository.save(usage);
    return this.getUsageOrFail(savedUsage.id);
  }

  async update(
    id: string,
    updateTicketUsageDto: UpdateTicketUsageDto,
  ): Promise<TicketEquipmentUsage> {
    const usage = await this.getUsageOrFail(id);
    const nextEquipmentId = updateTicketUsageDto.equipmentId ?? usage.equipment_id;
    const nextQuantity = updateTicketUsageDto.quantityUsed ?? usage.quantity_used;

    if (nextEquipmentId === usage.equipment_id) {
      await this.adjustEquipmentAvailability(
        usage.equipment_id,
        nextQuantity - usage.quantity_used,
      );
    } else {
      await this.adjustEquipmentAvailability(usage.equipment_id, -usage.quantity_used);
      await this.adjustEquipmentAvailability(nextEquipmentId, nextQuantity);
    }

    const updatedUsage = this.usageRepository.merge(usage, {
      equipment_id: nextEquipmentId,
      ...this.mapDtoToEntityPayload({
        ...updateTicketUsageDto,
        ticketId: updateTicketUsageDto.ticketId ?? usage.ticket_id,
        quantityUsed: nextQuantity,
        ticketCreatedAt:
          updateTicketUsageDto.ticketCreatedAt ??
          usage.ticket_created_at.toISOString(),
      }),
    });

    const savedUsage = await this.usageRepository.save(updatedUsage);
    return this.getUsageOrFail(savedUsage.id);
  }

  async remove(id: string): Promise<void> {
    const usage = await this.getUsageOrFail(id);
    await this.adjustEquipmentAvailability(usage.equipment_id, -usage.quantity_used);
    await this.usageRepository.remove(usage);
  }

  findOne(id: string): Promise<TicketEquipmentUsage> {
    return this.getUsageOrFail(id);
  }

  async findAll(query: QueryTicketUsageDto): Promise<{
    items: TicketEquipmentUsage[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;

    const qb = this.usageRepository
      .createQueryBuilder('usage')
      .leftJoinAndSelect('usage.equipment', 'equipment')
      .leftJoinAndSelect('equipment.category', 'category')
      .orderBy('usage.ticket_created_at', 'DESC')
      .addOrderBy('usage.linked_at', 'DESC');

    if (query.ticketId) {
      qb.andWhere('usage.ticket_id = :ticketId', { ticketId: query.ticketId });
    }

    if (query.equipmentId) {
      qb.andWhere('usage.equipment_id = :equipmentId', {
        equipmentId: query.equipmentId,
      });
    }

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

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }
}

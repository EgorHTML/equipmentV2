import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, Repository } from 'typeorm';
import { Category } from 'src/category/category.entity';
import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { QueryEquipmentDto } from './dto/query-equipment.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';
import { Equipment } from './entity/equipment.entity';

@Injectable()
export class EquipmentService {
  constructor(
    @Inject('EQUIPMENT_REPOSITORY')
    private readonly equipmentRepository: Repository<Equipment>,
    @Inject('TENANT_ENTITY_MANAGER')
    private readonly entityManager: EntityManager,
  ) {}

  private async ensureCategoryExists(categoryId: string): Promise<void> {
    const category = await this.entityManager
      .getRepository(Category)
      .findOneBy({ id: categoryId });

    if (!category) {
      throw new NotFoundException('Category not found');
    }
  }

  private async ensureParentExists(parentId?: string): Promise<Equipment | null> {
    if (!parentId) {
      return null;
    }

    const parent = await this.equipmentRepository.findOneBy({ id: parentId });
    if (!parent) {
      throw new NotFoundException('Parent equipment not found');
    }

    return parent;
  }

  private normalizeQuantities(
    quantityTotal?: number | null,
    quantityAvailable?: number | null,
  ): { quantityTotal: number | null; quantityAvailable: number | null } {
    const normalizedTotal = quantityTotal ?? null;
    const normalizedAvailable =
      quantityAvailable ?? (normalizedTotal !== null ? normalizedTotal : null);

    if (
      normalizedTotal !== null &&
      normalizedAvailable !== null &&
      normalizedAvailable > normalizedTotal
    ) {
      throw new BadRequestException(
        'quantityAvailable cannot be greater than quantityTotal',
      );
    }

    return {
      quantityTotal: normalizedTotal,
      quantityAvailable: normalizedAvailable,
    };
  }

  async create(dto: CreateEquipmentDto): Promise<Equipment> {
    await this.ensureCategoryExists(dto.categoryId);
    const parent = await this.ensureParentExists(dto.parentId);
    const quantities = this.normalizeQuantities(
      dto.quantityTotal,
      dto.quantityAvailable,
    );

    const equipment = this.equipmentRepository.create({
      parent_id: parent?.id ?? null,
      category_id: dto.categoryId,
      name: dto.name,
      serial_number: dto.serialNumber?.trim() || null,
      warranty_end: dto.warrantyEnd ? new Date(dto.warrantyEnd) : null,
      article: dto.article?.trim() || null,
      description: dto.description?.trim() || null,
      quantity_total: quantities.quantityTotal,
      quantity_available: quantities.quantityAvailable,
    });

    return this.equipmentRepository.save(equipment);
  }

  async findAll(query: QueryEquipmentDto): Promise<Equipment[]> {
    const qb = this.equipmentRepository
      .createQueryBuilder('equipment')
      .leftJoinAndSelect('equipment.category', 'category')
      .leftJoinAndSelect('equipment.parent', 'parent')
      .orderBy('equipment.created_at', 'DESC');

    if (query.categoryId) {
      qb.andWhere('equipment.category_id = :categoryId', {
        categoryId: query.categoryId,
      });
    }

    if (query.search) {
      qb.andWhere(
        `(
          LOWER(equipment.name) LIKE :search OR
          LOWER(COALESCE(equipment.serial_number, '')) LIKE :search OR
          LOWER(COALESCE(equipment.article, '')) LIKE :search
        )`,
        { search: `%${query.search.toLowerCase()}%` },
      );
    }

    return qb.getMany();
  }

  async findOne(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findOne({
      where: { id },
      relations: {
        category: true,
        parent: true,
        children: true,
      },
    });

    if (!equipment) {
      throw new NotFoundException('Equipment not found');
    }

    return equipment;
  }

  async update(id: string, dto: UpdateEquipmentDto): Promise<Equipment> {
    const equipment = await this.findOne(id);

    if (dto.categoryId) {
      await this.ensureCategoryExists(dto.categoryId);
    }

    const parent =
      dto.parentId !== undefined
        ? await this.ensureParentExists(dto.parentId)
        : undefined;

    const quantities = this.normalizeQuantities(
      dto.quantityTotal ?? equipment.quantity_total,
      dto.quantityAvailable ?? equipment.quantity_available,
    );

    const merged = this.equipmentRepository.merge(equipment, {
      parent_id: parent === undefined ? equipment.parent_id : (parent?.id ?? null),
      category_id: dto.categoryId ?? equipment.category_id,
      name: dto.name ?? equipment.name,
      serial_number: dto.serialNumber?.trim() ?? equipment.serial_number,
      warranty_end:
        dto.warrantyEnd !== undefined
          ? dto.warrantyEnd
            ? new Date(dto.warrantyEnd)
            : null
          : equipment.warranty_end,
      article: dto.article?.trim() ?? equipment.article,
      description: dto.description?.trim() ?? equipment.description,
      quantity_total: quantities.quantityTotal,
      quantity_available: quantities.quantityAvailable,
    });

    if (merged.id === merged.parent_id) {
      throw new BadRequestException('Equipment cannot reference itself as parent');
    }

    return this.equipmentRepository.save(merged);
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const equipment = await this.findOne(id);
    await this.equipmentRepository.remove(equipment);

    return {
      id,
      deleted: true,
    };
  }
}

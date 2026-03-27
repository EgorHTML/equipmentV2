import { Category } from 'src/category/category.entity';
import { Equipment } from 'src/equipment/entity/equipment.entity';
import { EquipmentCompanyLink } from 'src/equipment/entity/equipment-company-link.entity';
import { EquipmentUserLink } from 'src/equipment/entity/equipment-user-link.entity';
import { TicketEquipmentUsage } from 'src/ticket-usage/entity/ticket-equipment-usage.entity';

export const TENANT_ENTITIES = [
  Category,
  Equipment,
  EquipmentCompanyLink,
  EquipmentUserLink,
  TicketEquipmentUsage,
];

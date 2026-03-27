export interface IEquipment {
  id: string;
  parent_id: string | null;
  category_id: string;
  name: string;
  serial_number: string | null;
  warranty_end: Date | null;
  article: string | null;
  description: string | null;
  quantity_total: number | null;
  quantity_available: number | null;
  created_at: Date;
  updated_at: Date;
}

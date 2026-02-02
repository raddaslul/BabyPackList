export type PackType = 'full' | 'light';

export interface Category {
  id: string;
  name: string;
  sort_order: number;
}

export interface PackItem {
  id: string;
  category_id: string;
  label: string;
  icon_name: string;
  pack_type: PackType;
  sort_order: number;
}

export interface CategoryWithItems {
  category: Category;
  items: PackItem[];
}

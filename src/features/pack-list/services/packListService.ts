import { getDb } from '../../../shared/services/dbClient';
import type { PackItem, Category, CategoryWithItems } from '../../../shared/types/packList';
import type { PackType } from '../../../shared/types/packList';

export function getPackItemsByType(packType: PackType): CategoryWithItems[] {
  const db = getDb();

  const categoriesResult = db.executeSync(
    `SELECT id, name, sort_order FROM category ORDER BY sort_order ASC`
  );
  const categories = (categoriesResult.rows ?? []) as unknown as Category[];

  const itemsResult = db.executeSync(
    `SELECT id, category_id, label, icon_name, pack_type, sort_order
     FROM pack_item
     WHERE pack_type = ?
     ORDER BY category_id, sort_order ASC`,
    [packType]
  );
  const items = (itemsResult.rows ?? []) as unknown as PackItem[];

  const itemsByCategory = new Map<string, PackItem[]>();
  for (const item of items) {
    const list = itemsByCategory.get(item.category_id) ?? [];
    list.push(item);
    itemsByCategory.set(item.category_id, list);
  }

  return categories
    .filter((c) => itemsByCategory.has(c.id))
    .map((category) => ({
      category,
      items: itemsByCategory.get(category.id) ?? [],
    }));
}

export function addPackItem(
  packType: PackType,
  categoryId: string,
  label: string,
  options?: { addToLight?: boolean }
): void {
  const db = getDb();
  const timestamp = Date.now();
  const iconName = 'package-variant';

  let typesToAdd: PackType[];
  if (packType === 'light') {
    typesToAdd = ['light', 'full'];
  } else {
    typesToAdd = options?.addToLight ? ['full', 'light'] : ['full'];
  }

  for (const type of typesToAdd) {
    const id = `item-${type}-${timestamp}`;
    const maxOrderResult = db.executeSync(
      `SELECT MAX(sort_order) as max_order FROM pack_item WHERE category_id = ? AND pack_type = ?`,
      [categoryId, type]
    );
    const maxOrder =
      (maxOrderResult.rows?.[0] as { max_order: number | null })?.max_order ??
      -1;
    const sortOrder = maxOrder + 1;

    db.executeSync(
      `INSERT INTO pack_item (id, category_id, label, icon_name, pack_type, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, categoryId, label, iconName, type, sortOrder]
    );
  }
}

function getPairedItemId(itemId: string): string | null {
  const parts = itemId.split('-');
  if (parts.length < 3) return null;
  const type = parts[1] as PackType;
  if (type !== 'full' && type !== 'light') return null;
  const suffix = parts.slice(2).join('-');
  const otherType: PackType = type === 'full' ? 'light' : 'full';
  const otherId = `item-${otherType}-${suffix}`;
  const result = getDb().executeSync(
    'SELECT 1 FROM pack_item WHERE id = ?',
    [otherId]
  );
  return (result.rows?.length ?? 0) > 0 ? otherId : null;
}

export function isItemInOtherPack(itemId: string): boolean {
  return getPairedItemId(itemId) !== null;
}

export function updatePackItem(
  itemId: string,
  updates: { label?: string; categoryId?: string }
): void {
  const db = getDb();
  const { label, categoryId } = updates;
  if (label !== undefined) {
    db.executeSync('UPDATE pack_item SET label = ? WHERE id = ?', [
      label.trim(),
      itemId,
    ]);
  }
  if (categoryId !== undefined) {
    const itemResult = db.executeSync(
      'SELECT pack_type FROM pack_item WHERE id = ?',
      [itemId]
    );
    const packType = (itemResult.rows?.[0] as { pack_type: PackType } | undefined)
      ?.pack_type;
    if (packType) {
      const maxOrderResult = db.executeSync(
        `SELECT MAX(sort_order) as max_order FROM pack_item WHERE category_id = ? AND pack_type = ?`,
        [categoryId, packType]
      );
      const maxOrder =
        (maxOrderResult.rows?.[0] as { max_order: number | null })?.max_order ??
        -1;
      const sortOrder = maxOrder + 1;
      db.executeSync(
        'UPDATE pack_item SET category_id = ?, sort_order = ? WHERE id = ?',
        [categoryId, sortOrder, itemId]
      );
    }
  }
}

export function deletePackItem(
  itemId: string,
  options?: { alsoFromOtherPack?: boolean }
): void {
  const db = getDb();
  const pairedId = options?.alsoFromOtherPack ? getPairedItemId(itemId) : null;
  db.executeSync('DELETE FROM pack_item WHERE id = ?', [itemId]);
  if (pairedId) {
    db.executeSync('DELETE FROM pack_item WHERE id = ?', [pairedId]);
  }
}

export function getCategories(): Category[] {
  const db = getDb();
  const result = db.executeSync(
    'SELECT id, name, sort_order FROM category ORDER BY sort_order ASC'
  );
  return (result.rows ?? []) as unknown as Category[];
}

export function addCategory(name: string): void {
  const db = getDb();
  const id = `category-${Date.now()}`;
  const maxOrderResult = db.executeSync(
    'SELECT MAX(sort_order) as max_order FROM category'
  );
  const maxOrder =
    (maxOrderResult.rows?.[0] as { max_order: number | null })?.max_order ?? -1;
  const sortOrder = maxOrder + 1;

  db.executeSync(
    'INSERT INTO category (id, name, sort_order) VALUES (?, ?, ?)',
    [id, name.trim(), sortOrder]
  );
}

export function updateCategory(categoryId: string, name: string): void {
  const db = getDb();
  db.executeSync('UPDATE category SET name = ? WHERE id = ?', [
    name.trim(),
    categoryId,
  ]);
}

export function reorderCategory(
  categoryId: string,
  direction: 'up' | 'down'
): void {
  const db = getDb();
  const result = db.executeSync(
    'SELECT id, sort_order FROM category ORDER BY sort_order ASC'
  );
  const rows = (result.rows ?? []) as { id: string; sort_order: number }[];
  const idx = rows.findIndex((r) => r.id === categoryId);
  if (idx < 0) return;
  if (direction === 'up' && idx === 0) return;
  if (direction === 'down' && idx === rows.length - 1) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  const a = rows[idx];
  const b = rows[swapIdx];
  db.executeSync('UPDATE category SET sort_order = ? WHERE id = ?', [
    b.sort_order,
    a.id,
  ]);
  db.executeSync('UPDATE category SET sort_order = ? WHERE id = ?', [
    a.sort_order,
    b.id,
  ]);
}

export function reorderPackItem(
  itemId: string,
  direction: 'up' | 'down'
): void {
  const db = getDb();
  const itemResult = db.executeSync(
    'SELECT category_id, pack_type FROM pack_item WHERE id = ?',
    [itemId]
  );
  const item = (itemResult.rows?.[0] as {
    category_id: string;
    pack_type: PackType;
  } | undefined);
  if (!item) return;
  const listResult = db.executeSync(
    `SELECT id, sort_order FROM pack_item WHERE category_id = ? AND pack_type = ? ORDER BY sort_order ASC`,
    [item.category_id, item.pack_type]
  );
  const rows = (listResult.rows ?? []) as { id: string; sort_order: number }[];
  const idx = rows.findIndex((r) => r.id === itemId);
  if (idx < 0) return;
  if (direction === 'up' && idx === 0) return;
  if (direction === 'down' && idx === rows.length - 1) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  const a = rows[idx];
  const b = rows[swapIdx];
  db.executeSync('UPDATE pack_item SET sort_order = ? WHERE id = ?', [
    b.sort_order,
    a.id,
  ]);
  db.executeSync('UPDATE pack_item SET sort_order = ? WHERE id = ?', [
    a.sort_order,
    b.id,
  ]);
}

export function updatePackItemOrder(
  categoryId: string,
  packType: PackType,
  itemIdsInOrder: string[]
): void {
  const db = getDb();
  itemIdsInOrder.forEach((id, index) => {
    db.executeSync(
      'UPDATE pack_item SET sort_order = ? WHERE id = ? AND category_id = ? AND pack_type = ?',
      [index, id, categoryId, packType]
    );
  });
}

export function deleteCategory(categoryId: string): void {
  const db = getDb();
  db.executeSync('DELETE FROM pack_item WHERE category_id = ?', [categoryId]);
  db.executeSync('DELETE FROM category WHERE id = ?', [categoryId]);
}

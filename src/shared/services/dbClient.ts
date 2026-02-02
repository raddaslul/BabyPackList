import { open, type DB } from '@op-engineering/op-sqlite';

const DB_NAME = 'babypacklist.sqlite';

let db: DB | null = null;

export function getDb(): DB {
  if (!db) {
    db = open({ name: DB_NAME });
  }
  return db;
}

export function initDatabase(): void {
  const database = getDb();

  // Category table
  database.executeSync(`
    CREATE TABLE IF NOT EXISTS category (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `);

  // Pack item table
  database.executeSync(`
    CREATE TABLE IF NOT EXISTS pack_item (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      label TEXT NOT NULL,
      icon_name TEXT NOT NULL DEFAULT 'package-variant',
      pack_type TEXT NOT NULL CHECK (pack_type IN ('full', 'light')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (category_id) REFERENCES category(id)
    )
  `);

  // Check if seed data exists
  const result = database.executeSync('SELECT COUNT(*) as count FROM pack_item');
  const count = (result.rows?.[0] as { count: number })?.count ?? 0;

  if (count === 0) {
    runSeedMigrationSync(database);
  }
}

function runSeedMigrationSync(database: DB): void {
  // Use executeSync for sync seed to avoid race with initial load
  database.executeSync('BEGIN TRANSACTION');
  try {
    // Insert categories
    const categories = [
      { id: 'category-food', name: '이유식/분유', sort_order: 0 },
      { id: 'category-snack', name: '간식', sort_order: 1 },
      { id: 'category-hygiene', name: '위생', sort_order: 2 },
      { id: 'category-clothes', name: '옷/악세서리', sort_order: 3 },
      { id: 'category-etc', name: '기타', sort_order: 4 },
    ];

    for (const c of categories) {
      database.executeSync(
        'INSERT OR IGNORE INTO category (id, name, sort_order) VALUES (?, ?, ?)',
        [c.id, c.name, c.sort_order]
      );
    }

    // Pack items: (id, category_id, label, icon_name, pack_type, sort_order)
    // Full pack = all items, Light pack = essential items only (separate rows)
    const fullPackItems: [string, string, string, string, string, number][] = [
      ['item-full-1', 'category-food', '스틱분유 6개', 'baby-bottle', 'full', 0],
      ['item-full-2', 'category-food', '분유물', 'cup', 'full', 1],
      ['item-full-3', 'category-food', '젖병 2개', 'baby-bottle', 'full', 2],
      ['item-full-4', 'category-food', '예린물병', 'bottle-tonic-plus', 'full', 3],
      ['item-full-5', 'category-food', '수저', 'silverware-fork-knife', 'full', 4],
      ['item-full-6', 'category-food', '그릇', 'bowl', 'full', 5],
      ['item-full-7', 'category-food', '턱받이', 'tshirt-crew', 'full', 6],
      ['item-full-8', 'category-food', '이유식', 'food-apple', 'full', 7],
      ['item-full-9', 'category-snack', '간식', 'cookie', 'full', 0],
      ['item-full-10', 'category-hygiene', '물티슈', 'towel', 'full', 0],
      ['item-full-11', 'category-hygiene', '손수건', 'hand-heart', 'full', 1],
      ['item-full-12', 'category-hygiene', '기저귀', 'baby-face', 'full', 2],
      ['item-full-13', 'category-hygiene', '기저귀 비닐', 'package-variant', 'full', 3],
      ['item-full-14', 'category-hygiene', '팬티', 'tshirt-crew', 'full', 4],
      ['item-full-15', 'category-hygiene', '침발기', 'pacifier', 'full', 5],
      ['item-full-16', 'category-hygiene', '쪽쪽이', 'pacifier', 'full', 6],
      ['item-full-17', 'category-clothes', '여벌옷', 'tshirt-crew', 'full', 0],
      ['item-full-18', 'category-clothes', '머리끈', 'hair-dryer-outline', 'full', 1],
      ['item-full-19', 'category-clothes', '머리빗', 'face-woman-profile', 'full', 2],
      ['item-full-20', 'category-clothes', '핀', 'pin', 'full', 3],
      ['item-full-21', 'category-clothes', '마스크', 'face-mask', 'full', 4],
      ['item-full-22', 'category-clothes', '장갑', 'hand-back-right-outline', 'full', 5],
      ['item-full-23', 'category-clothes', '목도리', 'scarf', 'full', 6],
      ['item-full-24', 'category-etc', '휴대용 변기', 'toilet', 'full', 0],
      ['item-full-25', 'category-etc', '장난감', 'teddy-bear', 'full', 1],
      ['item-full-26', 'category-etc', '낮잠베개', 'pillow', 'full', 2],
      ['item-full-27', 'category-etc', '책', 'book-open-variant', 'full', 3],
    ];

    const lightPackItems: [string, string, string, string, string, number][] = [
      ['item-light-1', 'category-food', '젖병 2개', 'baby-bottle', 'light', 0],
      ['item-light-2', 'category-food', '예린물병', 'bottle-tonic-plus', 'light', 1],
      ['item-light-3', 'category-food', '수저', 'silverware-fork-knife', 'light', 2],
      ['item-light-4', 'category-snack', '간식', 'cookie', 'light', 0],
      ['item-light-5', 'category-hygiene', '물티슈', 'towel', 'light', 0],
      ['item-light-6', 'category-hygiene', '손수건', 'hand-heart', 'light', 1],
      ['item-light-7', 'category-hygiene', '기저귀', 'baby-face', 'light', 2],
      ['item-light-8', 'category-hygiene', '침발기', 'pacifier', 'light', 3],
      ['item-light-9', 'category-hygiene', '쪽쪽이', 'pacifier', 'light', 4],
      ['item-light-10', 'category-clothes', '여벌옷', 'tshirt-crew', 'light', 0],
      ['item-light-11', 'category-clothes', '마스크', 'face-mask', 'light', 1],
      ['item-light-12', 'category-clothes', '장갑', 'hand-back-right-outline', 'light', 2],
      ['item-light-13', 'category-clothes', '목도리', 'scarf', 'light', 3],
    ];

    const allItems = [...fullPackItems, ...lightPackItems];

    for (const [id, categoryId, label, iconName, packType, sortOrder] of allItems) {
      database.executeSync(
        `INSERT OR REPLACE INTO pack_item (id, category_id, label, icon_name, pack_type, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, categoryId, label, iconName, packType, sortOrder]
      );
    }

    database.executeSync('COMMIT');
  } catch (e) {
    database.executeSync('ROLLBACK');
    throw e;
  }
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

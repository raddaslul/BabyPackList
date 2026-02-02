import { useCallback, useEffect, useState } from 'react';
import {
  getPackItemsByType,
  addPackItem as addPackItemService,
  updatePackItem as updatePackItemService,
  deletePackItem as deletePackItemService,
  isItemInOtherPack as isItemInOtherPackService,
  getCategories,
  addCategory as addCategoryService,
  updateCategory as updateCategoryService,
  reorderCategory as reorderCategoryService,
  reorderPackItem as reorderPackItemService,
  updatePackItemOrder as updatePackItemOrderService,
  deleteCategory as deleteCategoryService,
} from '../services/packListService';
import type { PackType, Category, CategoryWithItems } from '../../../shared/types/packList';

export function usePackList() {
  const [packType, setPackType] = useState<PackType>('full');
  const [categoriesWithItems, setCategoriesWithItems] = useState<CategoryWithItems[]>([]);
  const [categories, setCategories] = useState<Category[]>(() =>
    getCategories()
  );
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const loadItems = useCallback(() => {
    const items = getPackItemsByType(packType);
    setCategoriesWithItems(items);
    setCategories(getCategories());
  }, [packType]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const refresh = useCallback(() => {
    loadItems();
  }, [loadItems]);

  const switchPackType = useCallback((type: PackType) => {
    setPackType(type);
    setCheckedItems({}); // Reset checks when switching pack type
  }, []);

  const toggleItem = useCallback((itemId: string) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  }, []);

  const resetChecks = useCallback(() => {
    setCheckedItems({});
  }, []);

  const addItem = useCallback(
    (categoryId: string, label: string, addToLight?: boolean) => {
      addPackItemService(packType, categoryId, label, {
        addToLight: packType === 'full' ? addToLight : undefined,
      });
      loadItems();
    },
    [packType, loadItems]
  );

  const editItem = useCallback(
    (itemId: string, categoryId: string, label: string) => {
      updatePackItemService(itemId, { categoryId, label });
      loadItems();
    },
    [loadItems]
  );

  const deleteItem = useCallback(
    (itemId: string, alsoFromOtherPack?: boolean) => {
      deletePackItemService(itemId, { alsoFromOtherPack });
      setCheckedItems((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
      loadItems();
    },
    [loadItems]
  );

  const isItemInOtherPack = useCallback((itemId: string) => {
    return isItemInOtherPackService(itemId);
  }, []);

  const addCategory = useCallback(
    (name: string) => {
      addCategoryService(name);
      loadItems();
    },
    [loadItems]
  );

  const editCategory = useCallback(
    (categoryId: string, name: string) => {
      updateCategoryService(categoryId, name);
      loadItems();
    },
    [loadItems]
  );

  const reorderCategory = useCallback(
    (categoryId: string, direction: 'up' | 'down') => {
      reorderCategoryService(categoryId, direction);
      loadItems();
    },
    [loadItems]
  );

  const reorderPackItem = useCallback(
    (itemId: string, direction: 'up' | 'down') => {
      reorderPackItemService(itemId, direction);
      loadItems();
    },
    [loadItems]
  );

  const updatePackItemOrder = useCallback(
    (categoryId: string, itemIdsInOrder: string[]) => {
      updatePackItemOrderService(categoryId, packType, itemIdsInOrder);
      loadItems();
    },
    [packType, loadItems]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      deleteCategoryService(categoryId);
      loadItems();
    },
    [loadItems]
  );

  const totalCount = categoriesWithItems.reduce(
    (sum, { items }) => sum + items.length,
    0
  );
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;

  return {
    packType,
    categoriesWithItems,
    categories,
    checkedItems,
    totalCount,
    checkedCount,
    switchPackType,
    toggleItem,
    resetChecks,
    addItem,
    editItem,
    deleteItem,
    isItemInOtherPack,
    addCategory,
    editCategory,
    reorderCategory,
    reorderPackItem,
    updatePackItemOrder,
    deleteCategory,
    refresh,
  };
}

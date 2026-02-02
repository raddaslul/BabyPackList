import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddItemModal } from '../components/AddItemModal';
import { CategoryModal } from '../components/CategoryModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { ItemActionModal } from '../components/ItemActionModal';
import { PackItem } from '../components/PackItem';
import { usePackList } from '../hooks/usePackList';

export function PackListScreen() {
  const isDarkMode = useColorScheme() === 'dark';
  const {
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
    deleteCategory,
    reorderCategory,
    reorderPackItem,
  } = usePackList();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [actionModalState, setActionModalState] = useState<{
    visible: boolean;
    itemId: string;
    label: string;
    categoryId: string;
  }>({ visible: false, itemId: '', label: '', categoryId: '' });
  const [editInitialData, setEditInitialData] = useState<{
    itemId: string;
    label: string;
    categoryId: string;
  } | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    visible: boolean;
    itemId: string;
    label: string;
  }>({ visible: false, itemId: '', label: '' });
  const [categoryDeleteModalState, setCategoryDeleteModalState] = useState<{
    visible: boolean;
    categoryId: string;
    name: string;
  }>({ visible: false, categoryId: '', name: '' });
  const [reorderModeCategoryId, setReorderModeCategoryId] = useState<
    string | null
  >(null);

  const handleResetPress = useCallback(() => {
    Alert.alert(
      '새 외출 시작',
      '체크를 모두 초기화할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: resetChecks,
        },
      ]
    );
  }, [resetChecks]);

  const handleLongPress = useCallback(
    (itemId: string, label: string, categoryId: string) => {
      setActionModalState({ visible: true, itemId, label, categoryId });
    },
    []
  );

  const handleActionEdit = useCallback(
    (itemId: string, label: string, categoryId: string) => {
      setEditInitialData({
        itemId,
        label,
        categoryId,
      });
      setActionModalState((prev) => ({ ...prev, visible: false }));
      setAddModalVisible(true);
    },
    []
  );

  const handleActionDelete = useCallback((itemId: string, label: string) => {
    setActionModalState((prev) => ({ ...prev, visible: false }));
    setDeleteModalState({
      visible: true,
      itemId,
      label,
    });
  }, []);

  const handleActionCancel = useCallback(() => {
    setActionModalState({ visible: false, itemId: '', label: '', categoryId: '' });
  }, []);

  const handleDeleteConfirm = useCallback(
    (alsoFromOtherPack: boolean) => {
      deleteItem(deleteModalState.itemId, alsoFromOtherPack);
      setDeleteModalState({ visible: false, itemId: '', label: '' });
    },
    [deleteItem, deleteModalState.itemId]
  );

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalState({ visible: false, itemId: '', label: '' });
  }, []);

  const handleDeleteCategory = useCallback(
    (categoryId: string, name: string) => {
      setCategoryDeleteModalState({ visible: true, categoryId, name });
    },
    []
  );

  const handleCategoryDeleteConfirm = useCallback(
    (_alsoFromOtherPack: boolean) => {
      deleteCategory(categoryDeleteModalState.categoryId);
      setCategoryDeleteModalState({ visible: false, categoryId: '', name: '' });
    },
    [deleteCategory, categoryDeleteModalState.categoryId]
  );

  const handleCategoryDeleteCancel = useCallback(() => {
    setCategoryDeleteModalState({ visible: false, categoryId: '', name: '' });
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, isDarkMode && styles.containerDark]}
      edges={['top']}
    >
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <View style={styles.headerTop}>
          <View>
            <Text
              style={[styles.title, isDarkMode && styles.titleDark]}
              numberOfLines={1}
            >
              짐 패킹 리스트
            </Text>
            <Text
              style={[styles.subtitle, isDarkMode && styles.subtitleDark]}
            >{`${checkedCount} / ${totalCount}`}</Text>
          </View>
          <View style={styles.headerButtons}>
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,
                isDarkMode && styles.iconButtonDark,
                pressed && styles.iconButtonPressed,
              ]}
              onPress={() => {
                setEditInitialData(null);
                setAddModalVisible(true);
              }}
            >
              <Text
                style={[
                  styles.addButtonIcon,
                  isDarkMode && styles.addButtonIconDark,
                ]}
              >
                +
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.resetButton,
                isDarkMode && styles.resetButtonDark,
                pressed && styles.resetButtonPressed,
              ]}
              onPress={handleResetPress}
            >
              <Text
                style={[
                  styles.resetButtonText,
                  isDarkMode && styles.resetButtonTextDark,
                ]}
              >
                새 외출 시작
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.toggle, isDarkMode && styles.toggleDark]}>
          <Pressable
            style={[
              styles.toggleOption,
              packType === 'full' && styles.toggleOptionActive,
              packType === 'full' && isDarkMode && styles.toggleOptionActiveDark,
            ]}
            onPress={() => switchPackType('full')}
          >
            <Text
              style={[
                styles.toggleText,
                packType === 'full' && styles.toggleTextActive,
                packType === 'full' && isDarkMode && styles.toggleTextActiveDark,
              ]}
            >
              Full pack
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.toggleOption,
              packType === 'light' && styles.toggleOptionActive,
              packType === 'light' && isDarkMode && styles.toggleOptionActiveDark,
            ]}
            onPress={() => switchPackType('light')}
          >
            <Text
              style={[
                styles.toggleText,
                packType === 'light' && styles.toggleTextActive,
                packType === 'light' && isDarkMode && styles.toggleTextActiveDark,
              ]}
            >
              Light pack
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {categoriesWithItems.map(({ category, items }) => (
          <View key={category.id} style={styles.categorySection}>
            <View style={styles.categorySectionHeader}>
              <Text
                style={[
                  styles.categoryTitle,
                  isDarkMode && styles.categoryTitleDark,
                ]}
              >
                {category.name}
              </Text>
              {reorderModeCategoryId === category.id && (
                <Pressable
                  style={({ pressed }) => [
                    styles.reorderModeButton,
                    isDarkMode && styles.reorderModeButtonDark,
                    pressed && styles.reorderModeButtonPressed,
                  ]}
                  onPress={() => setReorderModeCategoryId(null)}
                >
                  <Text
                    style={[
                      styles.reorderModeButtonText,
                      isDarkMode && styles.reorderModeButtonTextDark,
                    ]}
                  >
                    완료
                  </Text>
                </Pressable>
              )}
            </View>
            {items.map((item, index) => (
              <PackItem
                key={item.id}
                id={item.id}
                label={item.label}
                checked={!!checkedItems[item.id]}
                onToggle={() => toggleItem(item.id)}
                onLongPress={() =>
                  handleLongPress(item.id, item.label, item.category_id)
                }
                isDarkMode={isDarkMode}
                canMoveUp={
                  reorderModeCategoryId === category.id ? index > 0 : undefined
                }
                canMoveDown={
                  reorderModeCategoryId === category.id
                    ? index < items.length - 1
                    : undefined
                }
                onMoveUp={
                  reorderModeCategoryId === category.id
                    ? () => reorderPackItem(item.id, 'up')
                    : undefined
                }
                onMoveDown={
                  reorderModeCategoryId === category.id
                    ? () => reorderPackItem(item.id, 'down')
                    : undefined
                }
              />
            ))}
          </View>
        ))}
      </ScrollView>

      <AddItemModal
        visible={addModalVisible}
        categories={categories}
        packType={packType}
        onClose={() => {
          setAddModalVisible(false);
          setEditInitialData(null);
        }}
        onAdd={addItem}
        onEdit={editItem}
        initialData={editInitialData ?? undefined}
        onOpenCategoryManage={() => setCategoryModalVisible(true)}
      />

      <ItemActionModal
        visible={actionModalState.visible}
        itemId={actionModalState.itemId}
        label={actionModalState.label}
        categoryId={actionModalState.categoryId}
        onEdit={handleActionEdit}
        onDelete={handleActionDelete}
        onCancel={handleActionCancel}
        onReorder={(categoryId) => {
          setReorderModeCategoryId(categoryId);
          setActionModalState((prev) => ({ ...prev, visible: false }));
        }}
      />

      <CategoryModal
        visible={categoryModalVisible}
        categories={categories}
        onClose={() => setCategoryModalVisible(false)}
        onAddCategory={addCategory}
        onEditCategory={editCategory}
        onDeleteCategory={handleDeleteCategory}
        onReorderCategory={reorderCategory}
      />

      <DeleteConfirmModal
        visible={deleteModalState.visible}
        label={deleteModalState.label}
        packType={packType}
        isInOtherPack={isItemInOtherPack(deleteModalState.itemId)}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <DeleteConfirmModal
        visible={categoryDeleteModalState.visible}
        label={categoryDeleteModalState.name}
        packType={packType}
        isInOtherPack={false}
        title="카테고리 삭제"
        message={`"${categoryDeleteModalState.name}" 카테고리를 삭제할까요? 해당 카테고리의 모든 항목도 함께 삭제됩니다.`}
        onConfirm={handleCategoryDeleteConfirm}
        onCancel={handleCategoryDeleteCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  headerDark: {
    borderBottomColor: '#334155',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
  },
  titleDark: {
    color: '#f1f5f9',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: '#64748b',
  },
  subtitleDark: {
    color: '#94a3b8',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  iconButtonDark: {
    backgroundColor: '#334155',
  },
  iconButtonPressed: {
    opacity: 0.8,
  },
  addButtonIcon: {
    fontSize: 22,
    fontWeight: '600',
    color: '#475569',
  },
  addButtonIconDark: {
    color: '#94a3b8',
  },
  resetButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  resetButtonDark: {
    backgroundColor: '#334155',
  },
  resetButtonPressed: {
    opacity: 0.8,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  resetButtonTextDark: {
    color: '#94a3b8',
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 4,
  },
  toggleDark: {
    backgroundColor: '#1e293b',
  },
  toggleOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleOptionActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleOptionActiveDark: {
    backgroundColor: '#334155',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  toggleTextActive: {
    color: '#1e293b',
  },
  toggleTextActiveDark: {
    color: '#f1f5f9',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  categorySection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  categorySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
    minHeight: 32,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
  },
  categoryTitleDark: {
    color: '#94a3b8',
  },
  reorderModeButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    height: 32,
    justifyContent: 'center',
  },
  reorderModeButtonDark: {
    backgroundColor: '#334155',
  },
  reorderModeButtonPressed: {
    opacity: 0.8,
  },
  reorderModeButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  reorderModeButtonTextDark: {
    color: '#94a3b8',
  },
});

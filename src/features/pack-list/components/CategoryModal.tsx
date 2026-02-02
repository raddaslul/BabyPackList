import React, { useState } from 'react';
import {
  Dimensions,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import type { Category } from '../../../shared/types/packList';

const MODAL_HEIGHT = Dimensions.get('window').height * 0.65;

type CategoryModalProps = {
  visible: boolean;
  categories: Category[];
  onClose: () => void;
  onAddCategory: (name: string) => void;
  onEditCategory?: (categoryId: string, name: string) => void;
  onReorderCategory?: (categoryId: string, direction: 'up' | 'down') => void;
  onDeleteCategory: (categoryId: string, name: string) => void;
};

export function CategoryModal({
  visible,
  categories,
  onClose,
  onAddCategory,
  onEditCategory,
  onReorderCategory,
  onDeleteCategory,
}: CategoryModalProps) {
  const isDarkMode = useColorScheme() === 'dark';
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isReorderMode, setIsReorderMode] = useState(false);

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (trimmed) {
      onAddCategory(trimmed);
      setNewCategoryName('');
    }
  };

  const handleStartEdit = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setEditingName(cat.name);
  };

  const handleSaveEdit = () => {
    Keyboard.dismiss();
    if (editingCategoryId && onEditCategory) {
      const trimmed = editingName.trim();
      if (trimmed) {
        onEditCategory(editingCategoryId, trimmed);
        setEditingCategoryId(null);
        setEditingName('');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingCategoryId(null);
    setEditingName('');
  };

  const handleClose = () => {
    setNewCategoryName('');
    setEditingCategoryId(null);
    setEditingName('');
    setIsReorderMode(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
        />
        <View
          style={[
            styles.modal,
            isDarkMode && styles.modalDark,
            { height: MODAL_HEIGHT },
          ]}
        >
          <Text style={[styles.title, isDarkMode && styles.titleDark]}>
            카테고리 관리
          </Text>

          <Text
            style={[
              styles.sectionLabel,
              styles.sectionLabelTop,
              isDarkMode && styles.labelDark,
            ]}
          >
            카테고리 추가
          </Text>
          <View style={styles.addRow}>
            <TextInput
              style={[styles.input, isDarkMode && styles.inputDark]}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder="카테고리명"
              placeholderTextColor={isDarkMode ? '#64748b' : '#94a3b8'}
            />
            <Pressable
              style={[
                styles.addButton,
                !newCategoryName.trim() && styles.addButtonDisabled,
              ]}
              onPress={handleAddCategory}
              disabled={!newCategoryName.trim()}
            >
              <Text style={styles.addButtonText}>추가</Text>
            </Pressable>
          </View>

          <View style={styles.sectionLabelRow}>
            <Text
              style={[styles.sectionLabel, isDarkMode && styles.labelDark]}
            >
              카테고리 목록
            </Text>
            {onReorderCategory && (
              <Pressable
                style={({ pressed }) => [
                  styles.reorderModeButton,
                  isDarkMode && styles.reorderModeButtonDark,
                  pressed && styles.reorderModeButtonPressed,
                ]}
                onPress={() => setIsReorderMode((prev) => !prev)}
              >
                <Text
                  style={[
                    styles.reorderModeButtonText,
                    isDarkMode && styles.reorderModeButtonTextDark,
                  ]}
                >
                  {isReorderMode ? '완료' : '순서 편집'}
                </Text>
              </Pressable>
            )}
          </View>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            {categories.map((cat, index) => (
              <View
                key={cat.id}
                style={[
                  styles.categoryRow,
                  isDarkMode && styles.categoryRowDark,
                ]}
              >
                {editingCategoryId === cat.id ? (
                  <>
                    <TextInput
                      style={[
                        styles.editInput,
                        isDarkMode && styles.editInputDark,
                      ]}
                      value={editingName}
                      onChangeText={setEditingName}
                      placeholder="카테고리명"
                      placeholderTextColor={isDarkMode ? '#64748b' : '#94a3b8'}
                      autoFocus
                    />
                    <View style={styles.editActions}>
                      <Pressable
                        style={({ pressed }) => [
                          styles.saveButton,
                          !editingName.trim() && styles.saveButtonDisabled,
                          pressed && styles.editActionPressed,
                        ]}
                        onPress={handleSaveEdit}
                        disabled={!editingName.trim()}
                      >
                        <Text style={styles.saveButtonText}>저장</Text>
                      </Pressable>
                      <Pressable
                        style={({ pressed }) => [
                          styles.cancelEditButton,
                          isDarkMode && styles.cancelEditButtonDark,
                          pressed && styles.editActionPressed,
                        ]}
                        onPress={handleCancelEdit}
                      >
                        <Text
                          style={[
                            styles.cancelEditButtonText,
                            isDarkMode && styles.cancelEditButtonTextDark,
                          ]}
                        >
                          취소
                        </Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    <Text
                      style={[
                        styles.categoryName,
                        isDarkMode && styles.categoryNameDark,
                      ]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                    <View style={styles.rowActions}>
                      {onReorderCategory && isReorderMode ? (
                        <>
                          <Pressable
                            style={({ pressed }) => [
                              styles.orderButton,
                              isDarkMode && styles.orderButtonDark,
                              index === 0 && styles.orderButtonDisabled,
                              pressed && index > 0 && styles.deleteButtonPressed,
                            ]}
                            onPress={() => onReorderCategory(cat.id, 'up')}
                            disabled={index === 0}
                          >
                            <Text
                              style={[
                                styles.orderButtonText,
                                isDarkMode && styles.orderButtonTextDark,
                                index === 0 && styles.orderButtonTextDisabled,
                              ]}
                            >
                              ↑
                            </Text>
                          </Pressable>
                          <Pressable
                            style={({ pressed }) => [
                              styles.orderButton,
                              isDarkMode && styles.orderButtonDark,
                              index === categories.length - 1 &&
                                styles.orderButtonDisabled,
                              pressed &&
                                index < categories.length - 1 &&
                                styles.deleteButtonPressed,
                            ]}
                            onPress={() => onReorderCategory(cat.id, 'down')}
                            disabled={index === categories.length - 1}
                          >
                            <Text
                              style={[
                                styles.orderButtonText,
                                isDarkMode && styles.orderButtonTextDark,
                                index === categories.length - 1 &&
                                  styles.orderButtonTextDisabled,
                              ]}
                            >
                              ↓
                            </Text>
                          </Pressable>
                        </>
                      ) : (
                        <>
                          {onEditCategory && (
                            <Pressable
                              style={({ pressed }) => [
                                styles.editButton,
                                isDarkMode && styles.editButtonDark,
                                pressed && styles.deleteButtonPressed,
                              ]}
                              onPress={() => handleStartEdit(cat)}
                            >
                              <Text
                                style={[
                                  styles.editButtonText,
                                  isDarkMode && styles.editButtonTextDark,
                                ]}
                              >
                                수정
                              </Text>
                            </Pressable>
                          )}
                          <Pressable
                            style={({ pressed }) => [
                              styles.deleteButton,
                              pressed && styles.deleteButtonPressed,
                            ]}
                            onPress={() => onDeleteCategory(cat.id, cat.name)}
                          >
                            <Text style={styles.deleteButtonText}>삭제</Text>
                          </Pressable>
                        </>
                      )}
                    </View>
                  </>
                )}
              </View>
            ))}
          </ScrollView>

          <Pressable
            style={[styles.closeButton, isDarkMode && styles.closeButtonDark]}
            onPress={handleClose}
          >
            <Text
              style={[
                styles.closeButtonText,
                isDarkMode && styles.closeButtonTextDark,
              ]}
            >
              닫기
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalDark: {
    backgroundColor: '#1e293b',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 20,
  },
  titleDark: {
    color: '#f1f5f9',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  sectionLabelTop: {
    marginBottom: 12,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reorderModeButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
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
  labelDark: {
    color: '#94a3b8',
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
  },
  inputDark: {
    borderColor: '#334155',
    backgroundColor: '#0f172a',
    color: '#f1f5f9',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#38bdf8',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#94a3b8',
    opacity: 0.6,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
    marginBottom: 16,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  categoryRowDark: {
    borderBottomColor: '#334155',
  },
  categoryName: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  categoryNameDark: {
    color: '#f1f5f9',
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 32,
  },
  orderButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
    height: 32,
    justifyContent: 'center',
  },
  orderButtonDark: {
    backgroundColor: '#475569',
  },
  orderButtonDisabled: {
    opacity: 0.4,
  },
  orderButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  orderButtonTextDark: {
    color: '#94a3b8',
  },
  orderButtonTextDisabled: {
    color: '#94a3b8',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#e0f2fe',
    height: 32,
    justifyContent: 'center',
  },
  editButtonDark: {
    backgroundColor: '#0c4a6e',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0369a1',
  },
  editButtonTextDark: {
    color: '#7dd3fc',
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#fef2f2',
    height: 32,
    justifyContent: 'center',
  },
  deleteButtonPressed: {
    opacity: 0.8,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc2626',
  },
  editInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: '#1e293b',
  },
  editInputDark: {
    borderColor: '#334155',
    backgroundColor: '#0f172a',
    color: '#f1f5f9',
  },
  editActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 12,
  },
  editActionPressed: {
    opacity: 0.8,
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#38bdf8',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  saveButtonDisabled: {
    opacity: 0.6,
    backgroundColor: '#94a3b8',
  },
  cancelEditButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  cancelEditButtonDark: {
    backgroundColor: '#334155',
  },
  cancelEditButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  cancelEditButtonTextDark: {
    color: '#94a3b8',
  },
  closeButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  closeButtonDark: {
    backgroundColor: '#334155',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  closeButtonTextDark: {
    color: '#94a3b8',
  },
});

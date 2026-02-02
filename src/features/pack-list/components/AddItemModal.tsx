import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import type { Category } from '../../../shared/types/packList';

type AddItemModalProps = {
  visible: boolean;
  categories: Category[];
  packType: 'full' | 'light';
  onClose: () => void;
  onAdd: (categoryId: string, label: string, addToLight?: boolean) => void;
  onEdit?: (itemId: string, categoryId: string, label: string) => void;
  initialData?: { itemId: string; label: string; categoryId: string };
  onOpenCategoryManage?: () => void;
};

export function AddItemModal({
  visible,
  categories,
  packType,
  onClose,
  onAdd,
  onEdit,
  initialData,
  onOpenCategoryManage,
}: AddItemModalProps) {
  const isDarkMode = useColorScheme() === 'dark';
  const isEditMode = !!initialData;
  const [label, setLabel] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    categories[0]?.id ?? ''
  );
  const [addToLight, setAddToLight] = useState(false);

  useEffect(() => {
    if (visible && initialData) {
      setLabel(initialData.label);
      setSelectedCategoryId(initialData.categoryId);
    } else if (visible && !initialData) {
      setLabel('');
      setSelectedCategoryId(categories[0]?.id ?? '');
    }
  }, [visible, initialData, categories]);

  const handleSubmit = () => {
    const trimmed = label.trim();
    if (!trimmed || !selectedCategoryId) return;
    if (isEditMode && onEdit && initialData) {
      onEdit(initialData.itemId, selectedCategoryId, trimmed);
    } else {
      onAdd(selectedCategoryId, trimmed, packType === 'full' ? addToLight : undefined);
    }
    setLabel('');
    setSelectedCategoryId(categories[0]?.id ?? '');
    onClose();
  };

  const handleClose = () => {
    setLabel('');
    setAddToLight(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Pressable
          style={[styles.modal, isDarkMode && styles.modalDark]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text
            style={[styles.title, isDarkMode && styles.titleDark]}
          >
            {isEditMode ? '항목 수정' : '항목 추가'}
          </Text>

          <View style={styles.categoryHeader}>
            <Text
              style={[styles.label, isDarkMode && styles.labelDark]}
            >
              카테고리
            </Text>
            {onOpenCategoryManage && (
              <Pressable
                style={({ pressed }) => [
                  styles.categoryManageLink,
                  isDarkMode && styles.categoryManageLinkDark,
                  pressed && styles.categoryManageLinkPressed,
                ]}
                onPress={onOpenCategoryManage}
              >
                <Text
                  style={[
                    styles.categoryManageLinkText,
                    isDarkMode && styles.categoryManageLinkTextDark,
                  ]}
                >
                  카테고리 수정
                </Text>
              </Pressable>
            )}
          </View>
          <View style={[styles.categoryList, isDarkMode && styles.categoryListDark]}>
            {categories.map((cat) => (
              <Pressable
                key={cat.id}
                style={[
                  styles.categoryOption,
                  selectedCategoryId === cat.id && styles.categoryOptionActive,
                  selectedCategoryId === cat.id && isDarkMode && styles.categoryOptionActiveDark,
                ]}
                onPress={() => setSelectedCategoryId(cat.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategoryId === cat.id && styles.categoryTextActive,
                    selectedCategoryId === cat.id && isDarkMode && styles.categoryTextActiveDark,
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            ))}
          </View>

          {packType === 'full' && !isEditMode && (
            <Pressable
              style={styles.checkboxRow}
              onPress={() => setAddToLight((prev) => !prev)}
            >
              <View
                style={[
                  styles.checkbox,
                  addToLight && styles.checkboxChecked,
                ]}
              >
                {addToLight && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.checkboxLabel,
                  isDarkMode && styles.checkboxLabelDark,
                ]}
              >
                Light pack에도 추가
              </Text>
            </Pressable>
          )}

          <Text
            style={[styles.label, isDarkMode && styles.labelDark]}
          >
            항목명
          </Text>
          <TextInput
            style={[styles.input, isDarkMode && styles.inputDark]}
            value={label}
            onChangeText={setLabel}
            placeholder="예: 기저귀 5개"
            placeholderTextColor={isDarkMode ? '#64748b' : '#94a3b8'}
            autoFocus
          />

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
            >
              <Text style={styles.cancelButtonText}>취소</Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.addButton,
                (!label.trim() || !selectedCategoryId) && styles.addButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!label.trim() || !selectedCategoryId}
            >
              <Text style={styles.addButtonText}>{isEditMode ? '저장' : '추가'}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  labelDark: {
    color: '#94a3b8',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  categoryManageLink: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  categoryManageLinkDark: {
    backgroundColor: '#334155',
  },
  categoryManageLinkPressed: {
    opacity: 0.8,
  },
  categoryManageLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  categoryManageLinkTextDark: {
    color: '#94a3b8',
  },
  categoryListDark: {},
  categoryOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  categoryOptionActive: {
    backgroundColor: '#38bdf8',
  },
  categoryOptionActiveDark: {
    backgroundColor: '#38bdf8',
  },
  categoryText: {
    fontSize: 14,
    color: '#475569',
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  categoryTextActiveDark: {
    color: '#fff',
    fontWeight: '600',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#38bdf8',
    borderColor: '#38bdf8',
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#475569',
  },
  checkboxLabelDark: {
    color: '#94a3b8',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
    marginBottom: 24,
  },
  inputDark: {
    borderColor: '#334155',
    backgroundColor: '#0f172a',
    color: '#f1f5f9',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f5f9',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  addButton: {
    backgroundColor: '#38bdf8',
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
});

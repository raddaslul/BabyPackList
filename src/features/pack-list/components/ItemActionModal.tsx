import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';

const MODAL_HEIGHT = Dimensions.get('window').height * 0.4;

type ItemActionModalProps = {
  visible: boolean;
  itemId: string;
  label: string;
  categoryId: string;
  onEdit: (itemId: string, label: string, categoryId: string) => void;
  onDelete: (itemId: string, label: string) => void;
  onCancel: () => void;
  onReorder?: (categoryId: string) => void;
};

export function ItemActionModal({
  visible,
  itemId,
  label,
  categoryId,
  onEdit,
  onDelete,
  onCancel,
  onReorder,
}: ItemActionModalProps) {
  const isDarkMode = useColorScheme() === 'dark';
  const slideY = useRef(new Animated.Value(MODAL_HEIGHT)).current;
  const closingRef = useRef(false);

  useEffect(() => {
    if (visible) {
      closingRef.current = false;
      slideY.setValue(MODAL_HEIGHT);
      Animated.spring(slideY, {
        toValue: 0,
        useNativeDriver: false,
        damping: 28,
        stiffness: 220,
      }).start();
    } else {
      slideY.setValue(MODAL_HEIGHT);
    }
  }, [visible, slideY]);

  const closeWithAnimation = (callback: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;
    Animated.timing(slideY, {
      toValue: MODAL_HEIGHT,
      duration: 250,
      useNativeDriver: false,
    }).start(() => {
      callback();
    });
  };

  const handleEdit = () => {
    closeWithAnimation(() => onEdit(itemId, label, categoryId));
  };

  const handleDelete = () => {
    closeWithAnimation(() => onDelete(itemId, label));
  };

  const handleCancel = () => {
    closeWithAnimation(onCancel);
  };

  const handleReorder = () => {
    closeWithAnimation(() => onReorder?.(categoryId));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleCancel}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.scrim}
          activeOpacity={1}
          onPress={handleCancel}
        />
        <Animated.View
          style={[
            styles.modal,
            isDarkMode && styles.modalDark,
            { height: MODAL_HEIGHT, transform: [{ translateY: slideY }] },
          ]}
          pointerEvents="box-none"
        >
          <View collapsable={false}>
          <Text
            style={[styles.label, isDarkMode && styles.labelDark]}
            numberOfLines={1}
          >
            "{label}"
          </Text>
          <TouchableOpacity
            style={[
              styles.editButton,
              isDarkMode && styles.editButtonDark,
            ]}
            activeOpacity={0.7}
            onPress={handleEdit}
            delayPressIn={0}
          >
            <Text
              style={[
                styles.editButtonText,
                isDarkMode && styles.editButtonTextDark,
              ]}
            >
              수정
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={handleDelete}
            delayPressIn={0}
          >
            <Text style={styles.deleteButtonText}>삭제</Text>
          </TouchableOpacity>
          {onReorder != null && (
            <TouchableOpacity
              style={[
                styles.reorderButton,
                isDarkMode && styles.reorderButtonDark,
              ]}
              activeOpacity={0.7}
              onPress={handleReorder}
              delayPressIn={0}
            >
              <Text
                style={[
                  styles.reorderButtonText,
                  isDarkMode && styles.reorderButtonTextDark,
                ]}
              >
                순서 변경
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.cancelButton,
              isDarkMode && styles.cancelButtonDark,
            ]}
            activeOpacity={0.7}
            onPress={handleCancel}
            delayPressIn={0}
          >
            <Text
              style={[
                styles.cancelButtonText,
                isDarkMode && styles.cancelButtonTextDark,
              ]}
            >
              취소
            </Text>
          </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  scrim: {
    flex: 1,
  },
  modal: {
    width: '100%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalDark: {
    backgroundColor: '#1e293b',
  },
  label: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 20,
    textAlign: 'center',
  },
  labelDark: {
    color: '#94a3b8',
  },
  editButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    marginBottom: 12,
  },
  editButtonDark: {
    backgroundColor: '#0ea5e9',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  editButtonTextDark: {
    color: '#fff',
  },
  deleteButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    marginBottom: 12,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  reorderButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#ccfbf1',
    alignItems: 'center',
    marginBottom: 12,
  },
  reorderButtonDark: {
    backgroundColor: '#134e4a',
  },
  reorderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f766e',
  },
  reorderButtonTextDark: {
    color: '#5eead4',
  },
  cancelButton: {
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  cancelButtonDark: {
    backgroundColor: '#334155',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  cancelButtonTextDark: {
    color: '#94a3b8',
  },
});

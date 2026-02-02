import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';

type DeleteConfirmModalProps = {
  visible: boolean;
  label: string;
  packType: 'full' | 'light';
  isInOtherPack: boolean;
  onConfirm: (alsoFromOtherPack: boolean) => void;
  onCancel: () => void;
  title?: string;
  message?: string;
};

export function DeleteConfirmModal({
  visible,
  label,
  packType,
  isInOtherPack,
  onConfirm,
  onCancel,
  title: titleOverride,
  message: messageOverride,
}: DeleteConfirmModalProps) {
  const isDarkMode = useColorScheme() === 'dark';
  const [alsoFromOtherPack, setAlsoFromOtherPack] = useState(false);

  const otherPackLabel = packType === 'full' ? 'Light pack' : 'Full pack';
  const title = titleOverride ?? '항목 삭제';
  const message = messageOverride ?? `"${label}"을(를) 삭제할까요?`;

  const handleConfirm = () => {
    onConfirm(alsoFromOtherPack);
    setAlsoFromOtherPack(false);
  };

  const handleCancel = () => {
    setAlsoFromOtherPack(false);
    onCancel();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleCancel} />
        <View
          style={[styles.modal, isDarkMode && styles.modalDark]}
          onStartShouldSetResponder={() => true}
        >
          <Text style={[styles.title, isDarkMode && styles.titleDark]}>
            {title}
          </Text>
          <Text style={[styles.message, isDarkMode && styles.messageDark]}>
            {message}
          </Text>
          {isInOtherPack && (
            <Pressable
              style={[
                styles.checkboxRow,
                isDarkMode && styles.checkboxRowDark,
              ]}
              onPress={() => setAlsoFromOtherPack((prev) => !prev)}
            >
              <View
                style={[
                  styles.checkbox,
                  alsoFromOtherPack && styles.checkboxChecked,
                  isDarkMode && styles.checkboxDark,
                  alsoFromOtherPack && isDarkMode && styles.checkboxCheckedDark,
                ]}
              >
                {alsoFromOtherPack && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </View>
              <Text
                style={[
                  styles.checkboxLabel,
                  isDarkMode && styles.checkboxLabelDark,
                ]}
              >
                {otherPackLabel}에서도 삭제
              </Text>
            </Pressable>
          )}
          <View style={styles.buttons}>
            <Pressable
              style={({ pressed }) => [
                styles.cancelButton,
                isDarkMode && styles.cancelButtonDark,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleCancel}
            >
              <Text
                style={[
                  styles.cancelButtonText,
                  isDarkMode && styles.cancelButtonTextDark,
                ]}
              >
                취소
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleConfirm}
            >
              <Text style={styles.deleteButtonText}>삭제</Text>
            </Pressable>
          </View>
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
    maxWidth: 320,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
  },
  modalDark: {
    backgroundColor: '#1e293b',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  titleDark: {
    color: '#f1f5f9',
  },
  message: {
    fontSize: 16,
    color: '#475569',
    marginBottom: 20,
  },
  messageDark: {
    color: '#94a3b8',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  checkboxRowDark: {
    backgroundColor: '#0f172a',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDark: {
    borderColor: '#475569',
  },
  checkboxChecked: {
    backgroundColor: '#38bdf8',
    borderColor: '#38bdf8',
  },
  checkboxCheckedDark: {
    backgroundColor: '#0ea5e9',
    borderColor: '#0ea5e9',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#334155',
    flex: 1,
  },
  checkboxLabelDark: {
    color: '#e2e8f0',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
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
  deleteButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonPressed: {
    opacity: 0.8,
  },
});

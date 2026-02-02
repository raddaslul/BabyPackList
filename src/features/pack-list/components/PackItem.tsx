import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type PackItemProps = {
  id: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
  onLongPress?: () => void;
  isDarkMode?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
};

export function PackItem({
  id,
  label,
  checked,
  onToggle,
  onLongPress,
  isDarkMode = false,
  canMoveUp = false,
  canMoveDown = false,
  onMoveUp,
  onMoveDown,
}: PackItemProps) {
  const showOrderButtons =
    (onMoveUp != null || onMoveDown != null) &&
    (canMoveUp || canMoveDown);

  return (
    <Pressable
      key={id}
      style={({ pressed }) => [
        styles.container,
        isDarkMode && styles.containerDark,
        pressed && styles.pressed,
        isDarkMode && pressed && styles.pressedDark,
      ]}
      onPress={onToggle}
      onLongPress={onLongPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text
        style={[
          styles.label,
          checked && styles.labelChecked,
          isDarkMode && styles.labelDark,
          isDarkMode && checked && styles.labelCheckedDark,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {showOrderButtons && (
        <View style={styles.orderButtons}>
          <Pressable
            style={({ pressed: p }) => [
              styles.orderButton,
              isDarkMode && styles.orderButtonDark,
              !canMoveUp && styles.orderButtonDisabled,
              p && canMoveUp && styles.orderButtonPressed,
            ]}
            onPress={onMoveUp}
            disabled={!canMoveUp}
          >
            <Text
              style={[
                styles.orderButtonText,
                isDarkMode && styles.orderButtonTextDark,
                !canMoveUp && styles.orderButtonTextDisabled,
              ]}
            >
              ↑
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed: p }) => [
              styles.orderButton,
              isDarkMode && styles.orderButtonDark,
              !canMoveDown && styles.orderButtonDisabled,
              p && canMoveDown && styles.orderButtonPressed,
            ]}
            onPress={onMoveDown}
            disabled={!canMoveDown}
          >
            <Text
              style={[
                styles.orderButtonText,
                isDarkMode && styles.orderButtonTextDark,
                !canMoveDown && styles.orderButtonTextDisabled,
              ]}
            >
              ↓
            </Text>
          </Pressable>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
    minHeight: 60,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  containerDark: {
    borderBottomColor: '#334155',
  },
  pressed: {
    backgroundColor: '#f5f5f5',
  },
  pressedDark: {
    backgroundColor: '#1e293b',
  },
  checkbox: {
    width: 24,
    height: 24,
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
    fontSize: 14,
    fontWeight: '700',
  },
  label: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  labelChecked: {
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  labelDark: {
    color: '#f1f5f9',
  },
  labelCheckedDark: {
    color: '#64748b',
  },
  orderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
  },
  orderButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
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
  orderButtonPressed: {
    opacity: 0.8,
  },
  orderButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  orderButtonTextDark: {
    color: '#94a3b8',
  },
  orderButtonTextDisabled: {
    color: '#94a3b8',
  },
});

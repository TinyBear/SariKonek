import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, fontSizes, radii, spacing } from '../theme';

interface ConfirmDialogProps {
  visible: boolean;
  message: string;
  note?: string; // small warning text under the message
  confirmLabel: string;
  cancelLabel?: string; // leave out to show only the confirm button
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  visible,
  message,
  note,
  confirmLabel,
  cancelLabel,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!busy) onCancel();
      }}
    >
      {/* Tapping outside the card closes the dialog */}
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          if (!busy) onCancel();
        }}
        accessibilityLabel="Close dialog"
      >
        {/* Inner Pressable stops taps on the card from closing it */}
        <Pressable
          style={styles.card}
          onPress={() => {}}
          accessibilityViewIsModal
        >
          <Pressable
            style={styles.closeButton}
            onPress={onCancel}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>

          <Text style={styles.title}>Caution!</Text>
          <Text style={styles.message}>{message}</Text>
          {note ? <Text style={styles.note}>{note}</Text> : null}

          <View style={styles.actions}>
            {cancelLabel ? (
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  styles.cancelButton,
                  pressed && styles.cancelPressed,
                ]}
                onPress={onCancel}
                disabled={busy}
                accessibilityRole="button"
              >
                <Text style={styles.cancelText}>{cancelLabel}</Text>
              </Pressable>
            ) : null}

            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.confirmButton,
                (pressed || busy) && styles.confirmPressed,
              ]}
              onPress={onConfirm}
              disabled={busy}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color={colors.textInverse} />
              ) : (
                <Text style={styles.confirmText}>{confirmLabel}</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: `${colors.background}D9`,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },

  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
    elevation: 4,
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  closeButton: {
    position: 'absolute',
    top: spacing.xxs,
    right: spacing.xxs,
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeText: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: '600',
  },

  title: {
    color: colors.waveCoral,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },

  message: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: spacing.xs,
  },

  note: {
    color: colors.waveCoral,
    fontSize: fontSizes.xs,
    textAlign: 'center',
    lineHeight: 16,
  },

  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },

  button: {
    flex: 1,
    maxWidth: 160,
    minHeight: spacing.minTouchTarget,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButton: {
    backgroundColor: colors.surfaceElevated,
  },

  cancelPressed: {
    backgroundColor: colors.surfaceMuted,
  },

  cancelText: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },

  confirmButton: {
    backgroundColor: colors.waveCoral,
  },

  confirmPressed: {
    backgroundColor: colors.primaryDark,
  },

  confirmText: {
    color: colors.textInverse,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
});
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, radii, spacing } from '../theme';

/**
 * Single source of truth for how an order status is shown to users.
 * Never display the raw API value (for example "ReadyForPickup").
 */
const STATUS_LABELS: Record<string, string> = {
  Pending: 'Pending',
  Processing: 'Preparing',
  ReadyForPickup: 'Ready for Pickup',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
};

type StatusPalette = { bg: string; text: string; border: string };

const FALLBACK_PALETTE: StatusPalette = {
  bg: colors.surfaceMuted,
  text: colors.textSecondary,
  border: colors.border,
};

export function getOrderStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

interface OrderStatusBadgeProps {
  status: string;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const palette =
    (colors.orderStatus as Record<string, StatusPalette>)[status] ??
    FALLBACK_PALETTE;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
      accessible
      accessibilityLabel={`Status: ${getOrderStatusLabel(status)}`}
    >
      <Text style={[styles.text, { color: palette.text }]}>
        {getOrderStatusLabel(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },

  text: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
});
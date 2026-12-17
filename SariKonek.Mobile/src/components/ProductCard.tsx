import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import type { Product } from '../types';
import { colors, fontSizes, radii, spacing } from '../theme';
import { formatPeso } from '../utils/format';

function ProductIcon({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect
        x="9"
        y="15"
        width="30"
        height="27"
        rx="4"
        stroke={colors.textSecondary}
        strokeWidth="2"
      />
      <Path
        d="M17 15V13C17 9.7 20 7 24 7C28 7 31 9.7 31 13V15"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

interface ProductCardProps {
  product: Product;
  onAdd: () => void;
}

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  const outOfStock = product.stockQuantity <= 0;

  return (
    <View style={[styles.card, outOfStock && styles.cardUnavailable]}>
      <View style={styles.image}>
        <ProductIcon />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.stock}>Stock: {Math.max(product.stockQuantity, 0)}</Text>
          <Text style={styles.price}>{formatPeso(product.price)}</Text>
        </View>
      </View>

      {outOfStock ? (
        <View style={styles.unavailableTag}>
          <Text style={styles.unavailableText}>Not available</Text>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name} to cart`}
        >
          <Text style={styles.addText}>Add to Cart</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    overflow: 'hidden',
  },

  cardUnavailable: {
    opacity: 0.6,
  },

  image: {
    height: 104,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    gap: spacing.xxs,
  },

  name: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textPrimary,
    minHeight: 36,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },

  stock: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },

  price: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  addButton: {
    minHeight: spacing.minTouchTarget,
    margin: spacing.sm,
    marginTop: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addPressed: {
    backgroundColor: colors.primaryDark,
  },

  addText: {
    color: colors.textInverse,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },

  unavailableTag: {
    minHeight: spacing.minTouchTarget,
    margin: spacing.sm,
    marginTop: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },

  unavailableText: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
});
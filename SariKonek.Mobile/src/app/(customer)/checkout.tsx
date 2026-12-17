import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Path, Rect } from 'react-native-svg';

import FlowHeader from '../../components/FlowHeader';
import { useCart } from '../../context/CartContext';
import { createOrder, getStores } from '../../services/customer';
import { colors, fontSizes, radii, spacing } from '../../theme';
import { formatPeso } from '../../utils/format';

// ------------------------------------------
// HELPERS
// ------------------------------------------

// The server's reply to "create order" is not typed, so read the id carefully
function getOrderId(data: unknown): string | null {
  if (data && typeof data === 'object' && 'id' in data) {
    const id = (data as { id: unknown }).id;
    if (typeof id === 'string' && id) return id;
  }
  return null;
}

function WalletIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="6"
        width="18"
        height="13"
        rx="2.5"
        stroke={colors.textPrimary}
        strokeWidth="1.8"
      />
      <Path
        d="M16 12.5H21"
        stroke={colors.textPrimary}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ProductIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 48 48" fill="none">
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

// ------------------------------------------
// SCREEN
// ------------------------------------------

export default function CheckoutScreen() {
  const router = useRouter();
  const { storeId, items, total, setQty, clear } = useCart();

  const [storeName, setStoreName] = useState('Your Store');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('[CHECKOUT] Screen mounted');

    return () => {
      console.log('[CHECKOUT] Screen unmounted');
    };
  }, []);

  console.log('[CHECKOUT] Rendering:', {
    storeId,
    itemCount: items.length,
  });

  // Look up the store name (same approach as the cart screen)
  useEffect(() => {
    
    let isMounted = true;

    async function loadStoreName() {
      if (!storeId) {
        setStoreName('Your Store');
        return;
      }

      try {
        const stores = await getStores();
        const current = stores.find((store) => store.id === storeId);
        if (isMounted) setStoreName(current?.storeName ?? 'Your Store');
      } catch {
        if (isMounted) setStoreName('Your Store');
      }
    }

    void loadStoreName();

    return () => {
      isMounted = false;
    };
  }, [storeId]);

  async function placeOrder() {
    if (!storeId || items.length === 0 || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const created = await createOrder({
        storeId,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      const orderId = getOrderId(created);
      const placedStoreId = storeId;
      const placedStoreName = storeName;

      if (orderId) {
        router.replace({
          pathname: '/(customer)/order-progress',
          params: {
            id: orderId,
            storeId: placedStoreId,
            storeName: placedStoreName,
          },
        });
      } else {
        // The server did not send back an id, so show the order in History
        router.replace('/(customer)/(tabs)/orders');
      }

      clear();
    } catch (e: unknown) {
      const response = (
        e as { response?: { status?: number; data?: unknown } }
      )?.response;

      if (response?.status === 409) {
        setError(
          typeof response.data === 'string'
            ? response.data
            : 'One or more products no longer have enough stock. Review your cart and try again.'
        );
      } else {
        setError(
          e instanceof Error
            ? e.message
            : 'Unable to submit your order. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <FlowHeader
          title="Checkout"
          onBack={() => router.replace('/(customer)/(tabs)/cart')}
          backLabel="Back to cart"
        />

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Nothing to check out</Text>
          <Text style={styles.emptyMessage}>
            Your cart is empty. Add some products first.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              styles.emptyButton,
              pressed && styles.primaryButtonPressed,
            ]}
            onPress={() => router.replace('/(customer)/(tabs)')}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlowHeader
        title="Checkout"
        onBack={() => router.replace('/(customer)/(tabs)/cart')}
        backLabel="Back to cart"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Order details */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Order Details</Text>

          {items.map((item) => {
            const atMax = item.quantity >= item.product.stockQuantity;

            return (
              <View key={item.product.id} style={styles.itemRow}>
                <View style={styles.itemImage}>
                  <ProductIcon />
                </View>

                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatPeso(item.product.price)}
                  </Text>
                </View>

                <View style={styles.stepper}>
                  <Pressable
                    style={styles.stepperButton}
                    hitSlop={4}
                    onPress={() => setQty(item.product.id, item.quantity - 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${item.product.name} quantity`}
                  >
                    <Text style={styles.stepperText}>−</Text>
                  </Pressable>

                  <Text style={styles.stepperValue}>{item.quantity}</Text>

                  <Pressable
                    style={[styles.stepperButton, atMax && styles.stepperDisabled]}
                    hitSlop={4}
                    disabled={atMax}
                    onPress={() => setQty(item.product.id, item.quantity + 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${item.product.name} quantity`}
                  >
                    <Text style={styles.stepperText}>+</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        {/* Payment method (customers pay in cash at the store) */}
        <View style={[styles.card, styles.paymentRow]}>
          <Text style={styles.paymentLabel}>Payment Method</Text>
          <View style={styles.paymentValue}>
            <WalletIcon />
            <Text style={styles.paymentText}>CASH</Text>
          </View>
        </View>

        {/* Store details */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Store Details</Text>
          <Text style={styles.storeName}>{storeName}</Text>
        </View>

        {/* Order summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          {items.map((item) => (
            <View key={item.product.id} style={styles.summaryRow}>
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryName} numberOfLines={1}>
                  {item.product.name}
                </Text>
                <Text style={styles.summaryQty}>Quantity: {item.quantity}</Text>
              </View>

              <Text style={styles.summaryPrice}>
                {formatPeso(item.product.price * item.quantity)}
              </Text>
            </View>
          ))}

          <View style={styles.summaryTotal}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>{formatPeso(total)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Place order */}
      <View style={styles.footer}>
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryButtonPressed,
            (submitting || !storeId) && styles.primaryButtonDisabled,
          ]}
          disabled={submitting || !storeId}
          onPress={() => void placeOrder()}
          accessibilityRole="button"
          accessibilityLabel="Place order"
        >
          {submitting ? (
            <ActivityIndicator color={colors.textInverse} />
          ) : (
            <Text style={styles.primaryButtonText}>Place Order</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// ------------------------------------------
// STYLES
// ------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },

  // Cards
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },

  cardLabel: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },

  // Items
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
  },

  itemImage: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  itemPrice: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepperDisabled: {
    opacity: 0.4,
  },

  stepperText: {
    color: colors.textInverse,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    lineHeight: 22,
  },

  stepperValue: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  // Payment
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  paymentLabel: {
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },

  paymentValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  paymentText: {
    fontSize: fontSizes.sm,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  // Store
  storeName: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  // Summary
  summaryCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },

  summaryTitle: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primary,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryName: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.primaryDark,
  },

  summaryQty: {
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
  },

  summaryPrice: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  summaryTotalLabel: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  summaryTotalValue: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  // Footer
  footer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    alignItems: 'center',
  },

  errorBanner: {
    alignSelf: 'stretch',
    backgroundColor: colors.dangerLight,
    borderRadius: radii.sm,
    padding: spacing.sm,
  },

  errorText: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },

  primaryButton: {
    minWidth: 180,
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full,
    backgroundColor: colors.waveCoral,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
  },

  primaryButtonDisabled: {
    opacity: 0.6,
  },

  primaryButtonText: {
    color: colors.textInverse,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },

  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },

  emptyTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  emptyMessage: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },

  emptyButton: {
    marginTop: spacing.md,
  },
});
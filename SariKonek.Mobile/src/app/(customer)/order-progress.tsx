import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import ErrorState from '../../components/ErrorState';
import FlowHeader from '../../components/FlowHeader';
import LoadingState from '../../components/LoadingState';
import { getOrderStatusLabel } from '../../components/OrderStatusBadge';
import { getMyOrders, getProducts } from '../../services/customer';
import type { Order } from '../../types';
import { colors, fontSizes, radii, spacing } from '../../theme';
import { formatPeso } from '../../utils/format';

// ------------------------------------------
// TRACKER
// ------------------------------------------

// The four stages of a normal order, in order (API values).
// Labels come from the shared status helper so every screen matches.
const STEPS = ['Pending', 'Processing', 'ReadyForPickup', 'Completed'] as const;

function StepIcon({ step, color }: { step: string; color: string }) {
  const common = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  switch (step) {
    case 'Pending': // clock
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Path d="M12 7.5V12L15 14" {...common} />
        </Svg>
      );
    case 'Processing': // box
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" {...common} />
          <Path d="M4 7.5L12 12L20 7.5M12 12V21" {...common} />
        </Svg>
      );
    case 'ReadyForPickup': // bag
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path d="M6 8H18L19 20H5L6 8Z" {...common} />
          <Path d="M9 8V7C9 5.3 10.3 4 12 4C13.7 4 15 5.3 15 7V8" {...common} />
        </Svg>
      );
    default: // check
      return (
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Path d="M8.5 12.2L11 14.7L15.5 9.7" {...common} />
        </Svg>
      );
  }
}

function Tracker({ status }: { status: string }) {
  const cancelled = status === 'Cancelled';
  const current = STEPS.findIndex((step) => step === status);
  const progress = current > 0 ? current / (STEPS.length - 1) : 0;

  return (
    <View style={styles.trackerCard}>
      <View style={styles.trackerRow}>
        {/* Line behind the icons */}
        <View style={styles.trackLine}>
          <View
            style={[styles.trackLineFilled, { width: `${progress * 100}%` }]}
          />
        </View>

        {STEPS.map((step, index) => {
          const reached = !cancelled && index <= current;
          const strike = cancelled && index === 0;

          return (
            <View key={step} style={styles.trackerStep}>
              <View
                style={[
                  styles.stepCircle,
                  reached && styles.stepCircleReached,
                  !cancelled && index === current && styles.stepCircleCurrent,
                ]}
              >
                <StepIcon
                  step={step}
                  color={reached ? colors.textInverse : colors.textMuted}
                />
              </View>

              <Text
                style={[
                  styles.stepLabel,
                  reached && styles.stepLabelReached,
                  strike && styles.stepLabelCancelled,
                ]}
              >
                {getOrderStatusLabel(step)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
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

// ------------------------------------------
// SCREEN
// ------------------------------------------

export default function OrderProgressScreen() {
  const router = useRouter();
  const { id, storeId, storeName } = useLocalSearchParams<{
    id?: string;
    storeId?: string;
    storeName?: string;
  }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [productNames, setProductNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const finishedRef = useRef(false);

  const goToOrders = () => router.replace('/(customer)/(tabs)/orders');

  const loadOrder = useCallback(async () => {
    setError('');

    try {
      const orders = await getMyOrders();
      const found = orders.find((item) => item.id === id) ?? null;
      setOrder(found);
      finishedRef.current =
        found?.status === 'Completed' || found?.status === 'Cancelled';
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load your order.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Start fresh when a different order is opened
  useEffect(() => {
    setOrder(null);
    setLoading(true);
    finishedRef.current = false;
  }, [id]);

  // Product names (orders only carry product ids)
  useEffect(() => {
    if (!storeId) return;

    let isMounted = true;

    getProducts(storeId)
      .then((products) => {
        if (!isMounted) return;
        const names: Record<string, string> = {};
        products.forEach((product) => {
          names[product.id] = product.name;
        });
        setProductNames(names);
      })
      .catch(() => {
        // Not critical: items just show as "Item 1, 2..."
      });

    return () => {
      isMounted = false;
    };
  }, [storeId]);

  // Load, then keep the status live while this screen is in view
  useFocusEffect(
    useCallback(() => {
      void loadOrder();

      const interval = setInterval(() => {
        if (!finishedRef.current) void loadOrder();
      }, 10000);

      return () => clearInterval(interval);
    }, [loadOrder])
  );

  if (loading) {
    return <LoadingState message="Loading your order..." />;
  }

  if (error && !order) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadOrder();
        }}
      />
    );
  }

  // The order could not be found
  if (!order) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <FlowHeader
          title="Order Progress"
          onBack={goToOrders}
          backLabel="Back to orders"
        />

        <View style={styles.centered}>
          <Text style={styles.centeredTitle}>Order not found</Text>
          <Text style={styles.centeredMessage}>
            We could not find this order. You can check all of your orders in
            History.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.pill,
              styles.pillPrimary,
              pressed && styles.pillPrimaryPressed,
            ]}
            onPress={goToOrders}
            accessibilityRole="button"
          >
            <Text style={styles.pillText}>View Orders</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const status = String(order.status);
  const orderNumber = `#${String(order.id).slice(-6).toUpperCase()}`;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlowHeader
        title="Order Progress"
        onBack={goToOrders}
        backLabel="Back to orders"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Order details */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Order Details</Text>
          <Text style={styles.storeName}>{storeName || 'Sari-Sari Store'}</Text>

          {order.items?.map((orderItem, index) => (
            <View
              key={`${orderItem.productId}-${index}`}
              style={styles.itemRow}
            >
              <View style={styles.itemImage}>
                <Text style={styles.itemImageText}>{index + 1}</Text>
              </View>

              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {productNames[orderItem.productId] ?? `Item ${index + 1}`}
                </Text>
                <Text style={styles.itemSub}>
                  {formatPeso(orderItem.unitPrice)} x {orderItem.quantity}
                </Text>
              </View>
            </View>
          ))}

          <Text style={[styles.cardLabel, styles.gapTop]}>Order Number</Text>
          <Text style={styles.orderNumber}>{orderNumber}</Text>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Payment Method</Text>
            <WalletIcon />
            <Text style={styles.paymentText}>CASH</Text>
          </View>
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPeso(order.totalAmount)}</Text>
        </View>

        {/* Progress */}
        <Tracker status={status} />

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>
              Unable to refresh the status. We will try again shortly.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Status footer */}
      <View style={styles.footer}>
        {status === 'Cancelled' && (
          <View style={[styles.pill, styles.pillGrey]}>
            <Text style={styles.pillText}>Order Cancelled</Text>
          </View>
        )}

        {status === 'Completed' && (
          <View style={[styles.pill, styles.pillGrey]}>
            <Text style={styles.pillText}>Order Complete</Text>
          </View>
        )}

        {status === 'ReadyForPickup' && (
          <View style={styles.readyBanner}>
            <Text style={styles.readyText}>
              Your order is ready! Pay in cash at the store when you pick it up.
            </Text>
          </View>
        )}

        {(status === 'Pending' || status === 'Processing') && (
          <Text style={styles.footerNote}>
            This page updates automatically.
          </Text>
        )}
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

  // Order details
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

  gapTop: {
    marginTop: spacing.xs,
  },

  storeName: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  itemImage: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  itemImageText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },

  itemSub: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },

  orderNumber: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  paymentLabel: {
    fontSize: fontSizes.xs,
    color: colors.textPrimary,
  },

  paymentText: {
    fontSize: fontSizes.xs,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  // Total
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  totalLabel: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.primary,
  },

  totalValue: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.primary,
  },

  // Tracker
  trackerCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
  },

  trackerRow: {
    flexDirection: 'row',
  },

  trackLine: {
    position: 'absolute',
    top: 17,
    left: '12.5%',
    right: '12.5%',
    height: 2,
    backgroundColor: colors.border,
  },

  trackLineFilled: {
    height: 2,
    backgroundColor: colors.primary,
  },

  trackerStep: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },

  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepCircleReached: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  stepCircleCurrent: {
    borderWidth: 3,
    borderColor: colors.primaryLight,
  },

  stepLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    color: colors.textMuted,
  },

  stepLabelReached: {
    color: colors.textPrimary,
  },

  stepLabelCancelled: {
    color: colors.danger,
    textDecorationLine: 'line-through',
  },

  errorBanner: {
    backgroundColor: colors.dangerLight,
    borderRadius: radii.sm,
    padding: spacing.sm,
  },

  errorText: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },

  // Footer
  footer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 72,
    justifyContent: 'center',
  },

  footerNote: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },

  readyBanner: {
    alignSelf: 'stretch',
    backgroundColor: colors.successLight,
    borderRadius: radii.md,
    padding: spacing.sm,
  },

  readyText: {
    color: colors.success,
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textAlign: 'center',
  },

  pill: {
    minHeight: 48,
    minWidth: 180,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pillGrey: {
    backgroundColor: colors.textMuted,
  },

  pillPrimary: {
    backgroundColor: colors.waveCoral,
  },

  pillPrimaryPressed: {
    backgroundColor: colors.primaryDark,
  },

  pillText: {
    color: colors.textInverse,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },

  // Not found
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },

  centeredTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  centeredMessage: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
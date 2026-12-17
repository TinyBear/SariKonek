import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

import LoadingState from '../../../components/LoadingState';
import ErrorState from '../../../components/ErrorState';
import OrderStatusBadge from '../../../components/OrderStatusBadge';
import { getMyOrders } from '../../../services/customer';
import type { Order } from '../../../types';
import { colors, fontSizes, radii, spacing, typography } from '../../../theme';
import { formatOrderDate, formatPeso } from '../../../utils/format';
import { useRouter } from 'expo-router';
// ------------------------------------------
// ICONS
// ------------------------------------------

function HistoryIcon({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="5"
        y="3.5"
        width="14"
        height="17"
        rx="2.5"
        stroke={colors.primary}
        strokeWidth="1.8"
      />
      <Path
        d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H12.5"
        stroke={colors.primary}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      style={open ? { transform: [{ rotate: '180deg' }] } : undefined}
    >
      <Path
        d="M6 9L12 15L18 9"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ------------------------------------------
// ORDER CARD
// ------------------------------------------


function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const router = useRouter();

  const title = `Order #${String(order.id).slice(-6).toUpperCase()}`;

  function openOrderProgress() {
    router.push({
      pathname: '/(customer)/order-progress',
      params: {
        id: order.id,
      },
    });
  }

  return (
    
    <View style={styles.card}>
      <Pressable
        style={({ pressed }) => [
          styles.cardHeader,
          pressed && styles.cardPressed,
        ]}
        onPress={() => setExpanded((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${title}, ${expanded ? 'hide' : 'show'} details`}
      >
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {title}
          </Text>
          <Chevron open={expanded} />
        </View>

        <View style={styles.cardMeta}>
          <OrderStatusBadge status={String(order.status)} />
          <Text style={styles.cardDate}>
            {formatOrderDate(order.createdAt)}
          </Text>
        </View>
      </Pressable>

      {expanded && (
        <View style={styles.details}>
          {order.items?.map((orderItem, index) => (
            <View
              key={`${orderItem.productId}-${index}`}
              style={styles.itemRow}
            >
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>
                  Item {index + 1}
                </Text>
                <Text style={styles.itemSub}>
                  {orderItem.quantity} × {formatPeso(orderItem.unitPrice)}
                </Text>
              </View>

              <Text style={styles.itemSubtotal}>
                {formatPeso(
                  Number(orderItem.unitPrice) * Number(orderItem.quantity)
                )}
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {formatPeso(order.totalAmount)}
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.trackButton,
              pressed && styles.trackButtonPressed,
            ]}
            onPress={openOrderProgress}
            accessibilityRole="button"
          >
            <Text style={styles.trackButtonText}>
              View Order Progress
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}


// ------------------------------------------
// SCREEN
// ------------------------------------------

export default function CustomerOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setError('');

    try {
      setOrders(await getMyOrders());
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load orders.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();

    // Keep statuses live
    const interval = setInterval(() => {
      void loadOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadOrders]);

  if (loading) {
    return <LoadingState message="Loading your orders..." />;
  }

  if (error && orders.length === 0) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadOrders();
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <HistoryIcon />
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>
            Unable to refresh orders. Pull down to try again.
          </Text>
        </View>
      ) : null}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadOrders();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <HistoryIcon size={48} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyMessage}>
              Scan a store QR code or browse the stores to place your first
              order.
            </Text>
          </View>
        }
        renderItem={({ item }) => <OrderCard order={item} />}
      />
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },

  title: {
    ...typography.h1,
    fontWeight: '800',
    color: colors.waveCoral,
  },

  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },

  // Card
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },

  cardPressed: {
    backgroundColor: colors.surfaceMuted,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

  cardTitle: {
    flex: 1,
    ...typography.h2,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

  cardDate: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },

  cardHeader: {
    gap: spacing.xs,
  },

  trackButton: {
    backgroundColor: colors.waveCoral,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    alignItems: 'center',
    marginTop: spacing.xs,
  },

  trackButtonPressed: {
    backgroundColor: colors.primaryDark,
  },

  trackButtonText: {
    color: colors.textInverse,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },

  // Expanded details
  details: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  itemSub: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },

  itemSubtotal: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  totalLabel: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  totalValue: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  // Error + empty
  errorBanner: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.dangerLight,
    borderRadius: radii.sm,
  },

  errorText: {
    color: colors.danger,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },

  emptyTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },

  emptyMessage: {
    fontSize: fontSizes.sm,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
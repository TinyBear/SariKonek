
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

import {
  getStoreOrders,
  updateOrderStatus,
} from '../../services/storeOwner';

import type { Order, OrderStatus } from '../../types';

type OrderTab = 'Ongoing' | 'Completed' | 'Cancelled';

const COLORS = {
  background: '#FFF8F1',
  card: '#FFFFFF',
  orange: '#F15A32',
  lightOrange: '#FCE5D6',
  text: '#343434',
  secondary: '#888888',
  border: '#F1D8C6',
  green: '#4CAF50',
  gray: '#BDBDBD',
};

function nextStatus(status: string): OrderStatus | null {
  switch (status) {
    case 'Pending':
      return 'Processing';
    case 'Processing':
      return 'ReadyForPickup';
    case 'ReadyForPickup':
      return 'Completed';
    default:
      return null;
  }
}

function displayStatus(status: string): string {
  switch (status) {
    case 'Pending':
      return 'Waiting for Payment';
    case 'Processing':
      return 'Payment Received';
    case 'ReadyForPickup':
      return 'Preparing';
    case 'Completed':
      return 'Order Complete';
    case 'Cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

function actionLabel(status: string): string {
  switch (status) {
    case 'Pending':
      return 'Payment Received';
    case 'Processing':
      return 'Preparing';
    case 'ReadyForPickup':
      return 'Order Complete';
    default:
      return '';
  }
}

function formatDate(date?: string): string {
  if (!date) return 'Date unavailable';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return 'Date unavailable';
  }

  return parsed.toLocaleString();
}

export default function StoreOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState<OrderTab>('Ongoing');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setError('');

    try {
      const result = await getStoreOrders();
      setOrders(result);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load incoming orders.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();

    const interval = setInterval(() => {
      void loadOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadOrders]);

  const refresh = () => {
    setRefreshing(true);
    void loadOrders();
  };

  const advanceOrder = async (order: Order) => {
    const status = nextStatus(order.status);

    if (!status || updatingId) return;

    setUpdatingId(order.id);
    setError('');

    try {
      await updateOrderStatus(order.id, status);
      await loadOrders();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <LoadingState message="Loading incoming orders..." />;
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

  const ongoingOrders = orders.filter(
    (order) =>
      order.status !== 'Completed' &&
      order.status !== 'Cancelled'
  );

  const completedOrders = orders.filter(
    (order) => order.status === 'Completed'
  );

  const cancelledOrders = orders.filter(
    (order) => order.status === 'Cancelled'
  );

  const filteredOrders =
    activeTab === 'Ongoing'
      ? ongoingOrders
      : activeTab === 'Completed'
        ? completedOrders
        : cancelledOrders;

  const selectedOrder = orders.find(
    (order) => order.id === selectedOrderId
  );

  // ORDER PROGRESS SCREEN
  if (selectedOrder) {
    const upcoming = nextStatus(selectedOrder.status);

    const steps = [
      { label: 'Waiting\nfor Payment', completed: true },
      {
        label: 'Payment\nReceived',
        completed: [
          'Processing',
          'ReadyForPickup',
          'Completed',
        ].includes(selectedOrder.status),
      },
      {
        label: 'Preparing',
        completed: [
          'ReadyForPickup',
          'Completed',
        ].includes(selectedOrder.status),
      },
      {
        label: 'Order\nComplete',
        completed: selectedOrder.status === 'Completed',
      },
    ];

    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.detailContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
            />
          }
        >
          <Pressable
            style={styles.backButton}
            onPress={() => setSelectedOrderId(null)}
          >
            <Text style={styles.backText}>
              ← Order Progress
            </Text>
          </Pressable>

          <View style={styles.customerCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>👤</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>
                Order #{selectedOrder.id}
              </Text>
              <Text style={styles.mutedText}>
                {formatDate(selectedOrder.createdAt)}
              </Text>
              <Text style={styles.statusText}>
                {displayStatus(selectedOrder.status)}
              </Text>
            </View>
          </View>

          {/* ORDERED ITEMS */}
          <View style={styles.itemsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Ordered Items
              </Text>
              <Text style={styles.mutedText}>
                {selectedOrder.items?.length ?? 0} items
              </Text>
            </View>

            {selectedOrder.items?.map((item, index) => (
              <View
                key={`${item.productId}-${index}`}
                style={styles.productRow}
              >
                <View style={styles.productPlaceholder}>
                  <Text style={styles.productEmoji}>🛍️</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>
                    {item.productId}
                  </Text>
                  <Text style={styles.mutedText}>
                    Qty: {item.quantity}
                  </Text>
                </View>
              </View>
            ))}

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>
                ₱{Number(selectedOrder.totalAmount).toFixed(2)}
              </Text>
            </View>
          </View>

          {/* ORDER TIMELINE */}
          <View style={styles.timelineCard}>
            {steps.map((step, index) => (
              <View key={step.label} style={styles.timelineStep}>
                <View
                  style={[
                    styles.timelineCircle,
                    step.completed && styles.timelineActive,
                  ]}
                >
                  <Text style={styles.timelineIcon}>
                    {step.completed ? '✓' : `${index + 1}`}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.timelineLabel,
                    step.completed && styles.timelineLabelActive,
                  ]}
                >
                  {step.label}
                </Text>

                {index !== steps.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      steps[index + 1].completed &&
                        styles.timelineLineActive,
                    ]}
                  />
                )}
              </View>
            ))}
          </View>

          {/* ACTION BUTTONS */}
          {upcoming && (
            <View style={styles.actionContainer}>
              <Pressable
                style={[
                  styles.actionButton,
                  updatingId === selectedOrder.id &&
                    styles.disabledButton,
                ]}
                disabled={updatingId !== null}
                onPress={() => void advanceOrder(selectedOrder)}
              >
                {updatingId === selectedOrder.id ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.actionButtonText}>
                    {actionLabel(selectedOrder.status)}
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {selectedOrder.status === 'Completed' && (
            <View style={styles.completedBanner}>
              <Text style={styles.completedText}>
                ✓ Order successfully completed
              </Text>
            </View>
          )}

          {selectedOrder.status === 'Cancelled' && (
            <View style={styles.cancelledBanner}>
              <Text style={styles.cancelledText}>
                This order was cancelled.
              </Text>
            </View>
          )}

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}
        </ScrollView>

        <BottomNavigation />
      </View>
    );
  }

  // ORDERS HISTORY SCREEN
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
      </View>

      {/* ORDER TABS */}
      <View style={styles.tabs}>
        {(['Ongoing', 'Completed', 'Cancelled'] as OrderTab[]).map(
          (tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </Pressable>
          )
        )}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No {activeTab.toLowerCase()} orders right now.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.orderCard}
            onPress={() => setSelectedOrderId(item.id)}
          >
            <View style={styles.orderHeader}>
              <Text style={styles.orderLabel}>
                Order #{item.id}
              </Text>

              <Text style={styles.orderStatus}>
                {displayStatus(item.status)}
              </Text>
            </View>

            <Text style={styles.mutedText}>
              {formatDate(item.createdAt)}
            </Text>

            <View style={styles.previewItems}>
              {item.items?.slice(0, 3).map((line, index) => (
                <View
                  key={`${line.productId}-${index}`}
                  style={styles.previewProduct}
                >
                  <Text style={styles.previewProductName}>
                    {line.productId}
                  </Text>
                  <Text style={styles.mutedText}>
                    x{line.quantity}
                  </Text>
                </View>
              ))}

              {(item.items?.length ?? 0) > 3 && (
                <Text style={styles.mutedText}>
                  +{item.items!.length - 3} more items
                </Text>
              )}
            </View>

            <View style={styles.orderFooter}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>
                ₱{Number(item.totalAmount).toFixed(2)}
              </Text>
            </View>

            <Text style={styles.viewDetails}>
              View Order Progress →
            </Text>
          </Pressable>
        )}
      />

      <BottomNavigation />
    </View>
  );
}

// BOTTOM NAVIGATION
function BottomNavigation() {
  return (
    <View style={styles.bottomNav}>
      <View style={styles.navItem}>
        <Text style={styles.navIcon}>⌂</Text>
        <Text style={styles.navText}>Home</Text>
      </View>

      <View style={[styles.navItem, styles.selectedNav]}>
        <Text style={styles.navIcon}>▦</Text>
        <Text style={styles.selectedNavText}>Store</Text>
      </View>

      <View style={styles.navItem}>
        <Text style={styles.navIcon}>▤</Text>
        <Text style={styles.navText}>Orders</Text>
      </View>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: COLORS.orange,
  },

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },

  tab: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F1E8DF',
  },

  activeTab: {
    backgroundColor: COLORS.orange,
  },

  tabText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },

  activeTabText: {
    color: '#FFFFFF',
  },

  listContent: {
    padding: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },

  orderCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },

  orderLabel: {
    fontWeight: 'bold',
    fontSize: 14,
    color: COLORS.text,
  },

  orderStatus: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: 'bold',
  },

  mutedText: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  previewItems: {
    marginTop: 12,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: 8,
  },

  previewProduct: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },

  previewProductName: {
    color: COLORS.text,
    fontSize: 12,
    flex: 1,
  },

  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: 10,
    marginTop: 8,
  },

  totalLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.orange,
  },

  totalAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.orange,
  },

  viewDetails: {
    textAlign: 'right',
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 12,
  },

  emptyText: {
    textAlign: 'center',
    color: COLORS.secondary,
    marginTop: 60,
  },

  detailContent: {
    padding: 16,
    paddingBottom: 24,
  },

  backButton: {
    marginBottom: 18,
  },

  backText: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 18,
  },

  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 24,
    backgroundColor: COLORS.lightOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  avatarText: {
    fontSize: 20,
  },

  customerName: {
    fontWeight: 'bold',
    color: COLORS.text,
    fontSize: 13,
  },

  statusText: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
  },

  itemsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontWeight: 'bold',
    color: COLORS.text,
    fontSize: 13,
  },

  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#F8EDE4',
    gap: 10,
  },

  productPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: COLORS.lightOrange,
    alignItems: 'center',
    justifyContent: 'center',
  },

  productEmoji: {
    fontSize: 20,
  },

  productName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },

  timelineCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    paddingVertical: 18,
    paddingHorizontal: 6,
    borderRadius: 12,
    marginBottom: 16,
    justifyContent: 'space-between',
  },

  timelineStep: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },

  timelineCircle: {
    width: 27,
    height: 27,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.gray,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    zIndex: 1,
  },

  timelineActive: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },

  timelineIcon: {
    fontSize: 12,
    color: COLORS.orange,
    fontWeight: 'bold',
  },

  timelineLabel: {
    fontSize: 9,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 7,
  },

  timelineLabelActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },

  timelineLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: COLORS.gray,
    width: '75%',
    left: '62%',
    top: 13,
  },

  timelineLineActive: {
    backgroundColor: COLORS.orange,
  },

  actionContainer: {
    gap: 10,
  },

  actionButton: {
    backgroundColor: COLORS.orange,
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 8,
  },

  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  disabledButton: {
    opacity: 0.6,
  },

  completedBanner: {
    padding: 14,
    borderRadius: 9,
    backgroundColor: '#E4F5E7',
    alignItems: 'center',
  },

  completedText: {
    color: COLORS.green,
    fontWeight: 'bold',
  },

  cancelledBanner: {
    padding: 14,
    borderRadius: 9,
    backgroundColor: '#FCE5E5',
    alignItems: 'center',
  },

  cancelledText: {
    color: '#C62828',
    fontWeight: 'bold',
  },

  errorText: {
    color: '#D32F2F',
    padding: 10,
    fontSize: 12,
  },

  bottomNav: {
    height: 65,
    backgroundColor: '#FCE6D6',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 3,
  },

  navIcon: {
    fontSize: 20,
    color: '#777777',
  },

  navText: {
    fontSize: 10,
    color: '#777777',
  },

  selectedNav: {
    alignItems: 'center',
  },

  selectedNavText: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 10,
  },
});

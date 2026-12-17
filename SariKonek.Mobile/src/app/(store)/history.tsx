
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
import { getStoreOrders } from '../../services/storeOwner';
import type { Order } from '../../types';

type HistoryTab = 'Ongoing' | 'Completed' | 'Cancelled';

const COLORS = {
  orange: '#F15A32',
  background: '#FFF8F1',
  card: '#FFFFFF',
  lightOrange: '#FCE6D6',
  border: '#F1D8C6',
  text: '#343434',
  muted: '#999999',
  gray: '#777985',
};

function displayStatus(status: string) {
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
      return 'Order Cancelled';
    default:
      return status;
  }
}

function formatDate(date?: string) {
  if (!date) return 'Date unavailable';

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? 'Date unavailable'
    : parsed.toLocaleString();
}

export default function StoreHistoryScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] =
    useState<HistoryTab>('Completed');

  const [selectedOrderId, setSelectedOrderId] =
    useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setError('');

    try {
      setOrders(await getStoreOrders());
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load order history.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const historyOrders = orders.filter(
    (order) =>
      order.status === 'Completed' ||
      order.status === 'Cancelled'
  );

  const filteredOrders = historyOrders.filter(
    (order) => order.status === activeTab
  );

  const selectedOrder = orders.find(
    (order) => order.id === selectedOrderId
  );

  if (loading) {
    return <LoadingState message="Loading order history..." />;
  }

  if (error && orders.length === 0) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadHistory();
        }}
      />
    );
  }

  // ORDER PROGRESS DETAIL
  if (selectedOrder) {
    const isCancelled = selectedOrder.status === 'Cancelled';
    const isCompleted = selectedOrder.status === 'Completed';

    const steps = [
      {
        label: 'Waiting\nfor Payment',
        completed: true,
      },
      {
        label: 'Payment\nReceived',
        completed: true,
      },
      {
        label: 'Preparing',
        completed: true,
      },
      {
        label: 'Order\nComplete',
        completed: isCompleted,
      },
    ];

    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.detailContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadHistory();
              }}
            />
          }
        >
          <Pressable
            onPress={() => setSelectedOrderId(null)}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ← Order Progress
            </Text>
          </Pressable>

          {/* CUSTOMER / ORDER INFORMATION */}
          <View style={styles.customerCard}>
            <View style={styles.avatar}>
              <Text style={{ fontSize: 20 }}>👤</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>
                Order #{selectedOrder.id}
              </Text>

              <Text style={styles.mutedText}>
                {formatDate(selectedOrder.createdAt)}
              </Text>
            </View>
          </View>

          {/* ORDERED ITEMS */}
          <View style={styles.itemsCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                ▢ Ordered Items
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
                <View style={styles.productImage}>
                  <Text style={{ fontSize: 20 }}>🛍️</Text>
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

          {/* PROGRESS TIMELINE */}
          <View style={styles.timelineCard}>
            {steps.map((step, index) => (
              <View
                key={step.label}
                style={styles.timelineStep}
              >
                <View
                  style={[
                    styles.timelineCircle,
                    step.completed && styles.timelineActive,
                    isCancelled && styles.cancelledCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.timelineCheck,
                      step.completed && styles.activeCheck,
                    ]}
                  >
                    {step.completed ? '✓' : index + 1}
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

                {index < steps.length - 1 && (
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

          {/* FINAL ORDER STATUS */}
          <View
            style={[
              styles.finalStatus,
              isCancelled && styles.cancelledStatus,
            ]}
          >
            <Text style={styles.finalStatusText}>
              {isCancelled
                ? 'Order Cancelled'
                : 'Order Complete'}
            </Text>
          </View>

          <Text style={styles.currentStatus}>
            Status: {displayStatus(selectedOrder.status)}
          </Text>
        </ScrollView>

        <HistoryBottomNavigation />
      </View>
    );
  }

  // HISTORY LIST
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Orders ▤
        </Text>
      </View>

      {/* FILTER TABS */}
      <View style={styles.tabs}>
        {(['Ongoing', 'Completed', 'Cancelled'] as HistoryTab[]).map(
          (tab) => {
            const isActive = activeTab === tab;

            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tab,
                  isActive && styles.activeTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    isActive && styles.activeTabText,
                  ]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          }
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
            onRefresh={() => {
              setRefreshing(true);
              void loadHistory();
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No {activeTab.toLowerCase()} orders found.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.orderCard}
            onPress={() => setSelectedOrderId(item.id)}
          >
            <View style={styles.orderHeader}>
              <View style={styles.avatar}>
                <Text style={{ fontSize: 19 }}>👤</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.customerName}>
                  Order #{item.id}
                </Text>

                <Text style={styles.mutedText}>
                  {formatDate(item.createdAt)}
                </Text>
              </View>

              <Text
                style={[
                  styles.statusBadge,
                  item.status === 'Cancelled' &&
                    styles.cancelledBadge,
                ]}
              >
                {item.status}
              </Text>
            </View>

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
            </View>

            <View style={styles.orderFooter}>
              <Text style={styles.mutedText}>
                {item.items?.length ?? 0} items
              </Text>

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

      <HistoryBottomNavigation />
    </View>
  );
}

function HistoryBottomNavigation() {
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    color: COLORS.orange,
    fontSize: 21,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  tab: {
    backgroundColor: '#F3EAE2',
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 18,
  },
  activeTab: {
    backgroundColor: COLORS.orange,
  },
  tabText: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 14,
    paddingBottom: 25,
    flexGrow: 1,
  },
  orderCard: {
    backgroundColor: COLORS.card,
    borderRadius: 11,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  avatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: COLORS.lightOrange,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  mutedText: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 4,
  },
  statusBadge: {
    fontSize: 9,
    color: COLORS.orange,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
  },
  cancelledBadge: {
    color: '#777985',
    borderColor: '#BFC0C5',
  },
  previewItems: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12,
    paddingTop: 7,
  },
  previewProduct: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  previewProductName: {
    fontSize: 11,
    color: COLORS.text,
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingTop: 9,
    marginTop: 7,
  },
  totalAmount: {
    color: COLORS.orange,
    fontSize: 13,
    fontWeight: 'bold',
  },
  viewDetails: {
    textAlign: 'right',
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 10,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    color: COLORS.muted,
  },
  detailContent: {
    padding: 14,
    paddingBottom: 25,
  },
  backButton: {
    marginBottom: 16,
  },
  backText: {
    color: COLORS.orange,
    fontSize: 17,
    fontWeight: 'bold',
  },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    gap: 10,
  },
  itemsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: 13,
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
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.orange,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: '#F8EDE4',
    gap: 10,
  },
  productImage: {
    width: 40,
    height: 40,
    borderRadius: 7,
    backgroundColor: COLORS.lightOrange,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  totalLabel: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 12,
  },
  timelineCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingVertical: 19,
    paddingHorizontal: 4,
    marginBottom: 17,
  },
  timelineStep: {
    flex: 1,
    alignItems: 'center',
  },
  timelineCircle: {
    width: 25,
    height: 25,
    borderRadius: 15,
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
  cancelledCircle: {
    backgroundColor: COLORS.gray,
    borderColor: COLORS.gray,
  },
  timelineCheck: {
    color: COLORS.gray,
    fontSize: 11,
  },
  activeCheck: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  timelineLabel: {
    fontSize: 8,
    color: COLORS.muted,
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
    width: '75%',
    left: '62%',
    top: 12,
    backgroundColor: '#D9D9D9',
  },
  timelineLineActive: {
    backgroundColor: COLORS.orange,
  },
  finalStatus: {
    backgroundColor: COLORS.gray,
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
  },
  cancelledStatus: {
    backgroundColor: COLORS.gray,
  },
  finalStatusText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  currentStatus: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 10,
  },
  errorText: {
    color: '#D32F2F',
    padding: 10,
  },
  bottomNav: {
    height: 62,
    backgroundColor: COLORS.lightOrange,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopLeftRadius: 17,
    borderTopRightRadius: 17,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  navIcon: {
    fontSize: 19,
    color: '#777777',
  },
  navText: {
    fontSize: 9,
    color: '#777777',
  },
  selectedNav: {
    alignItems: 'center',
  },
  selectedNavText: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 9,
  },
});
  
import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  FlatList,
  RefreshControl,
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
  return status === 'ReadyForPickup' ? 'Ready for Pickup' : status;
}

export default function StoreOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setError('');

    try {
      setOrders(await getStoreOrders());
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load incoming orders.'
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
        e instanceof Error ? e.message : 'Unable to update order status.'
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

  const activeOrders = orders.filter(
    (order) => order.status !== 'Completed' && order.status !== 'Cancelled'
  );

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 10 }}>
        Incoming orders
      </Text>

      {error ? <Text>{error}</Text> : null}

      <FlatList
        data={activeOrders}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        ListEmptyComponent={<Text>No active orders right now.</Text>}
        renderItem={({ item }) => {
          const upcoming = nextStatus(item.status);

          return (
            <View
              style={{
                borderWidth: 1,
                borderColor: '#ccc',
                padding: 12,
                marginBottom: 10,
                gap: 6,
              }}
            >
              <Text style={{ fontWeight: '600' }}>
                Order {item.id}
              </Text>
              <Text>Status: {displayStatus(item.status)}</Text>
              <Text>Total: ₱{Number(item.totalAmount).toFixed(2)}</Text>
              <Text>
                Placed: {item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : 'Date unavailable'}
              </Text>
              <Text>Items: {item.items?.length ?? 0}</Text>

              {item.items?.map((line, index) => (
                <Text key={`${line.productId}-${index}`}>
                  • {line.productId} — Qty {line.quantity}
                </Text>
              ))}

              {upcoming ? (
                <Button
                  title={
                    updatingId === item.id
                      ? 'Updating...'
                      : `Mark ${displayStatus(upcoming)}`
                  }
                  disabled={updatingId !== null}
                  onPress={() => void advanceOrder(item)}
                />
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}
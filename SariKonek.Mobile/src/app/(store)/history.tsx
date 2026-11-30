import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getStoreOrders } from '../../services/storeOwner';
import type { Order } from '../../types';

export default function StoreHistoryScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setError('');

    try {
      setOrders(await getStoreOrders());
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load order history.'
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
    (order) => order.status === 'Completed' || order.status === 'Cancelled'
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

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 10 }}>
        Completed and cancelled orders
      </Text>

      {error ? <Text>{error}</Text> : null}

      <FlatList
        data={historyOrders}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadHistory();
            }}
          />
        }
        ListEmptyComponent={<Text>No completed or cancelled orders yet.</Text>}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              padding: 12,
              marginBottom: 10,
              gap: 6,
            }}
          >
            <Text style={{ fontWeight: '600' }}>Order {item.id}</Text>
            <Text>Status: {item.status}</Text>
            <Text>Total: ₱{Number(item.totalAmount).toFixed(2)}</Text>
            <Text>
              Placed: {item.createdAt
                ? new Date(item.createdAt).toLocaleString()
                : 'Date unavailable'}
            </Text>
            <Text>Items: {item.items?.length ?? 0}</Text>
          </View>
        )}
      />
    </View>
  );
}
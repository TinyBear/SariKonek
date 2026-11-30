import { useCallback, useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getMyStore } from '../../services/storeOwner';
import type { Store } from '../../types';

export default function StoreQrScreen() {
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStore = useCallback(async () => {
    setError('');

    try {
      setStore(await getMyStore());
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load your store.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStore();
  }, [loadStore]);

  if (loading) {
    return <LoadingState message="Loading your store QR code..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadStore();
        }}
      />
    );
  }

  if (!store) {
    return <ErrorState message="No store record was returned." onRetry={loadStore} />;
  }

  return (
    <View style={{ flex: 1, padding: 24, alignItems: 'center', gap: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>
        {store.storeName}
      </Text>

      <Text>{store.address || 'Address not provided'}</Text>

      <QRCode value={store.qrCodeIdentifier} size={240} />

      <Text>Store QR identifier</Text>
      <Text selectable>{store.qrCodeIdentifier}</Text>

      <Text>
        Customers can scan this code to open your store catalog. Keep a
        printed copy near the counter.
      </Text>

      <Button title="Refresh QR" onPress={() => {
        setLoading(true);
        void loadStore();
      }} />
    </View>
  );
}

import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';

import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getMyStore } from '../../services/storeOwner';
import type { Store } from '../../types';

const COLORS = {
  orange: '#F15A32',
  background: '#FFF8F1',
  card: '#FFFFFF',
  lightOrange: '#FCE6D6',
  border: '#F1D8C6',
  text: '#343434',
  muted: '#888888',
};

export default function StoreQrScreen() {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadStore = useCallback(async () => {
    setError('');

    try {
      setStore(await getMyStore());
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load your store.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadStore();
  }, [loadStore]);

  const refreshQR = () => {
    setRefreshing(true);
    void loadStore();
  };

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
    return (
      <ErrorState
        message="No store record was returned."
        onRetry={refreshQR}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            ← Store Profile
          </Text>
        </Pressable>

        <Text style={styles.title}>
          Store QR Code
        </Text>

        <Text style={styles.subtitle}>
          Let customers scan your QR code to visit your store.
        </Text>

        {/* STORE INFORMATION */}
        <View style={styles.storeCard}>
          <View style={styles.storeIcon}>
            <Text style={styles.storeEmoji}>🏪</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.storeName}>
              {store.storeName}
            </Text>

            <Text style={styles.storeAddress}>
              {store.address || 'Address not provided'}
            </Text>
          </View>
        </View>

        {/* QR CODE CARD */}
        <View style={styles.qrCard}>
          <Text style={styles.qrTitle}>
            Your Store QR Code
          </Text>

          <Text style={styles.qrDescription}>
            Scan this code to open your store catalog.
          </Text>

          <View style={styles.qrContainer}>
            <QRCode
              value={store.qrCodeIdentifier}
              size={220}
              backgroundColor="#FFFFFF"
              color="#222222"
            />
          </View>

          <Text style={styles.scanText}>
            Scan to Visit Store
          </Text>

          <View style={styles.identifierContainer}>
            <Text style={styles.identifierLabel}>
              QR IDENTIFIER
            </Text>

            <Text selectable style={styles.identifier}>
              {store.qrCodeIdentifier}
            </Text>
          </View>
        </View>

        {/* INSTRUCTIONS */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>
            How to use your QR Code
          </Text>

          <Text style={styles.instructionText}>
            1. Display or print your store QR code.
          </Text>

          <Text style={styles.instructionText}>
            2. Let customers scan it using their phone.
          </Text>

          <Text style={styles.instructionText}>
            3. Customers can open your store catalog.
          </Text>
        </View>

        {/* REFRESH BUTTON */}
        <Pressable
          style={[
            styles.refreshButton,
            refreshing && styles.disabledButton,
          ]}
          onPress={refreshQR}
          disabled={refreshing}
        >
          {refreshing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.refreshButtonText}>
              ↻ Refresh Store Information
            </Text>
          )}
        </Pressable>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 16,
    paddingBottom: 30,
  },

  backButton: {
    marginBottom: 18,
  },

  backText: {
    color: COLORS.orange,
    fontSize: 16,
    fontWeight: 'bold',
  },

  title: {
    color: COLORS.orange,
    fontSize: 22,
    fontWeight: 'bold',
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 18,
  },

  storeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    marginBottom: 16,
  },

  storeIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: COLORS.lightOrange,
    justifyContent: 'center',
    alignItems: 'center',
  },

  storeEmoji: {
    fontSize: 25,
  },

  storeName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },

  storeAddress: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  qrCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },

  qrTitle: {
    color: COLORS.orange,
    fontSize: 17,
    fontWeight: 'bold',
  },

  qrDescription: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },

  qrContainer: {
    marginTop: 22,
    marginBottom: 18,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },

  scanText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  identifierContainer: {
    width: '100%',
    marginTop: 20,
    padding: 12,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },

  identifierLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  identifier: {
    color: COLORS.text,
    fontSize: 11,
    textAlign: 'center',
  },

  instructionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },

  instructionTitle: {
    color: COLORS.orange,
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 10,
  },

  instructionText: {
    color: COLORS.text,
    fontSize: 11,
    lineHeight: 23,
  },

  refreshButton: {
    backgroundColor: COLORS.orange,
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
  },

  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.6,
  },
});

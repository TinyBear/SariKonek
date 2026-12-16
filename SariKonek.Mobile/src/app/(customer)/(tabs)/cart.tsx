
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Text,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useCart } from '../../../context/CartContext';
import {
  createOrder,
  getStores,
} from '../../../services/customer';

import { colors, spacing, radii } from '../../../theme';

export default function CustomerCartScreen() {
  const router = useRouter();

  const {
    storeId,
    items,
    total,
    itemCount,
    setQty,
    remove,
    clear,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [storeName, setStoreName] = useState('Your Store');

  useEffect(() => {
    let isMounted = true;

    async function loadStoreName() {
      if (!storeId) {
        setStoreName('Your Store');
        return;
      }

      try {
        const stores = await getStores();

        const currentStore = stores.find(
          (store) => store.id === storeId
        );

        if (isMounted) {
          setStoreName(currentStore?.storeName ?? 'Your Store');
        }
      } catch {
        if (isMounted) {
          setStoreName('Your Store');
        }
      }
    }

    void loadStoreName();

    return () => {
      isMounted = false;
    };
  }, [storeId]);

  async function checkout() {
    if (!storeId || items.length === 0 || submitting) return;

    setSubmitting(true);

    try {
      await createOrder({
        storeId,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      clear();

      Alert.alert(
        'Order placed',
        'Your order was submitted successfully.',
        [
          {
            text: 'View orders',
            onPress: () =>
              router.replace('/(customer)/(tabs)/orders'),
          },
        ]
      );
    } catch (error: unknown) {
      const response = (
        error as {
          response?: {
            status?: number;
            data?: unknown;
          };
        }
      )?.response;

      if (response?.status === 409) {
        Alert.alert(
          'Insufficient stock',
          typeof response.data === 'string'
            ? response.data
            : 'One or more products no longer have enough stock. Review your cart and try again.'
        );
      } else {
        Alert.alert(
          'Checkout failed',
          error instanceof Error
            ? error.message
            : 'Unable to submit your order. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Page Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.title}>Your Cart</Text>
          <Text style={styles.cartIcon}>🛒</Text>
        </View>

        <Text style={styles.itemCount}>
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </Text>
      </View>

      {/* Cart Products */}
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          items.length === 0 && styles.emptyListContent,
        ]}
        data={items}
        keyExtractor={(item) => item.product.id}
        showsVerticalScrollIndicator={false}

        // Store information only — product rows are rendered below.
        ListHeaderComponent={
          items.length > 0 ? (
            <View style={styles.storeCard}>
              <Text style={styles.storeName}>
                {storeName}
              </Text>
            </View>
          ) : undefined
        }

        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyIcon}>🛒</Text>
            </View>

            <Text style={styles.emptyTitle}>
              Your cart is empty
            </Text>

            <Text style={styles.emptyDescription}>
              Looks like you haven't added anything yet.
              Start shopping to fill your cart!
            </Text>

            <Pressable
              style={styles.shopButton}
              onPress={() =>
                router.replace('/(customer)/(tabs)')
              }
            >
              <Text style={styles.shopButtonText}>
                Start Shopping
              </Text>
            </Pressable>
          </View>
        }

        // Each cart product is rendered exactly once.
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View style={styles.productRow}>
              {/* Product Placeholder */}
              <View style={styles.productImage}>
                <Text style={styles.productImageIcon}>📦</Text>
              </View>

              {/* Product Information */}
              <View style={styles.productInfo}>
                <Text
                  style={styles.productName}
                  numberOfLines={2}
                >
                  {item.product.name}
                </Text>

                <Text style={styles.productPrice}>
                  ₱{Number(item.product.price).toFixed(2)}
                </Text>

                <Pressable
                  onPress={() => remove(item.product.id)}
                  hitSlop={8}
                >
                  <Text style={styles.removeText}>
                    Remove
                  </Text>
                </Pressable>
              </View>

              {/* Quantity Controls */}
              <View style={styles.quantityRow}>
                <Pressable
                  style={styles.quantityButton}
                  onPress={() =>
                    setQty(item.product.id, item.quantity - 1)
                  }
                  accessibilityLabel={`Decrease ${item.product.name} quantity`}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </Pressable>

                <View style={styles.quantityDisplay}>
                  <Text style={styles.quantity}>
                    {item.quantity}
                  </Text>
                </View>

                <Pressable
                  style={[
                    styles.quantityButton,
                    item.quantity >= item.product.stockQuantity &&
                      styles.disabledButton,
                  ]}
                  disabled={
                    item.quantity >= item.product.stockQuantity
                  }
                  onPress={() =>
                    setQty(item.product.id, item.quantity + 1)
                  }
                  accessibilityLabel={`Increase ${item.product.name} quantity`}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      {/* Bottom Total and Checkout */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <View style={styles.totalInfo}>
            <Text style={styles.totalLabel}>Total</Text>

            <Text style={styles.totalAmount}>
              ₱{total.toFixed(2)}
            </Text>
          </View>

          <Pressable
            style={[
              styles.checkoutButton,
              (submitting || items.length === 0 || !storeId) &&
                styles.checkoutDisabled,
            ]}
            disabled={
              submitting || items.length === 0 || !storeId
            }
            onPress={() => void checkout()}
          >
            <Text style={styles.checkoutText}>
              {submitting ? 'Please wait...' : 'Checkout'}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.primary,
  },

  cartIcon: {
    fontSize: 22,
  },

  itemCount: {
    fontSize: 13,
    color: colors.textMuted,
  },

  list: {
    flex: 1,
  },

  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  storeCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },

  storeName: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  productCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },

  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },

  productImage: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  productImageIcon: {
    fontSize: 24,
  },

  productInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  productPrice: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },

  removeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C94B43',
    marginTop: 4,
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  quantityButton: {
    width: 27,
    height: 27,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantityButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 20,
  },

  quantityDisplay: {
    minWidth: 32,
    paddingVertical: 4,
    paddingHorizontal: 5,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },

  quantity: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  disabledButton: {
    opacity: 0.35,
  },

  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },

  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },

  totalInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

  totalLabel: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  totalAmount: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  checkoutButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkoutDisabled: {
    opacity: 0.45,
  },

  checkoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },

  emptyIconContainer: {
    width: 90,
    height: 90,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  emptyIcon: {
    fontSize: 42,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  emptyDescription: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },

  shopButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full,
  },

  shopButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

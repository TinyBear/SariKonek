
import { useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  Text,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCart } from '../../../context/CartContext';
import { createOrder } from '../../../services/customer';

export default function CustomerCartScreen() {
  const router = useRouter();
  const { storeId, items, total, setQty, remove, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);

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
      Alert.alert('Order placed', 'Your order was submitted successfully.', [
        {
          text: 'View orders',
          onPress: () => router.replace('/(customer)/(tabs)/orders'),
        },
      ]);
    } catch (error: unknown) {
      const response = (
        error as { response?: { status?: number; data?: unknown } }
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
      <View style={styles.header}>
        <Text style={styles.title}>Shopping Cart</Text>
        <Text style={styles.itemCount}>
          {items.reduce((sum, item) => sum + item.quantity, 0)} items
        </Text>
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={items}
        keyExtractor={(item) => item.product.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {item.product.name}
              </Text>
              <Text style={styles.price}>
                ₱{Number(item.product.price).toFixed(2)} each
              </Text>
              <Text style={styles.subtotal}>
                Subtotal: ₱
                {(Number(item.product.price) * item.quantity).toFixed(2)}
              </Text>
            </View>

            <View style={styles.controls}>
              <View style={styles.quantityRow}>
                <Pressable
                  style={styles.quantityButton}
                  onPress={() => setQty(item.product.id, item.quantity - 1)}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </Pressable>

                <Text style={styles.quantity}>{item.quantity}</Text>

                <Pressable
                  style={[
                    styles.quantityButton,
                    item.quantity >= item.product.stockQuantity &&
                      styles.disabledButton,
                  ]}
                  disabled={item.quantity >= item.product.stockQuantity}
                  onPress={() => setQty(item.product.id, item.quantity + 1)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </Pressable>
              </View>

              <Pressable onPress={() => remove(item.product.id)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Estimated total</Text>
          <Text style={styles.totalAmount}>
            ₱{total.toFixed(2)}
          </Text>
        </View>

        <Text style={styles.paymentNote}>
          Payment and pickup are completed in-store. No online payment is collected.
        </Text>

        <Pressable
          style={[
            styles.checkoutButton,
            (submitting || items.length === 0 || !storeId) &&
              styles.checkoutDisabled,
          ]}
          disabled={submitting || items.length === 0 || !storeId}
          onPress={() => void checkout()}
        >
          <Text style={styles.checkoutText}>
            {submitting ? 'Submitting...' : 'Place order'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#222',
  },
  itemCount: {
    fontSize: 13,
    color: '#777',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 8,
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: '#777',
    fontSize: 15,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productInfo: {
    flex: 1,
    paddingRight: 8,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
  },
  price: {
    fontSize: 12,
    color: '#777',
    marginTop: 3,
  },
  subtotal: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginTop: 5,
  },
  controls: {
    alignItems: 'center',
    gap: 7,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: '#E8F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  quantityButtonText: {
    fontSize: 19,
    fontWeight: '600',
    color: '#247A45',
  },
  quantity: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 16,
    textAlign: 'center',
  },
  removeText: {
    fontSize: 12,
    color: '#D64545',
    fontWeight: '500',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#247A45',
  },
  paymentNote: {
    fontSize: 11,
    color: '#777',
    marginBottom: 10,
  },
  checkoutButton: {
    backgroundColor: '#247A45',
    borderRadius: 9,
    paddingVertical: 13,
    alignItems: 'center',
  },
  checkoutDisabled: {
    opacity: 0.5,
  },
  checkoutText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

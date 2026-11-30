import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import {
  createProduct,
  deleteProduct,
  getMyProducts,
  getMyStore,
  updateProduct,
} from '../../services/storeOwner';
import type { Product, SaveProductRequest, Store } from '../../types';

export default function StoreInventoryScreen() {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setStockQuantity('');
    setFormError('');
  };

  const loadInventory = useCallback(async () => {
    setError('');

    try {
      const ownerStore = await getMyStore();
      setStore(ownerStore);

      const data = await getMyProducts(ownerStore.id);
      setProducts(data);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to load inventory.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const refresh = () => {
    setRefreshing(true);
    void loadInventory();
  };

  const beginEdit = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setStockQuantity(String(product.stockQuantity));
    setFormError('');
  };

  const save = async () => {
    if (!store || saving) return;

    const parsedPrice = Number(price);
    const parsedStock = Number(stockQuantity);

    if (!name.trim()) {
      setFormError('Enter a product name.');
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError('Enter a valid price of zero or more.');
      return;
    }

    if (
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setFormError('Stock must be a whole number of zero or more.');
      return;
    }

    const request: SaveProductRequest = {
      storeId: store.id,
      name: name.trim(),
      price: parsedPrice,
      stockQuantity: parsedStock,
    };

    setSaving(true);
    setFormError('');

    try {
      if (editingId) {
        await updateProduct(editingId, request);
      } else {
        await createProduct(request);
      }

      resetForm();
      await loadInventory();
    } catch (e) {
      setFormError(
        e instanceof Error ? e.message : 'Unable to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (product: Product) => {
    Alert.alert(
      'Delete product',
      `Delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteProduct(product.id);
                await loadInventory();
              } catch (e) {
                Alert.alert(
                  'Delete failed',
                  e instanceof Error ? e.message : 'Unable to delete product.'
                );
              }
            })();
          },
        },
      ]
    );
  };

  if (loading) {
    return <LoadingState message="Loading inventory..." />;
  }

  if (error && !store) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadInventory();
        }}
      />
    );
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 10 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>
        Inventory {store ? `— ${store.storeName}` : ''}
      </Text>

      {error ? <Text>{error}</Text> : null}

      <View style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, gap: 8 }}>
        <Text style={{ fontWeight: '600' }}>
          {editingId ? 'Edit product' : 'Add product'}
        </Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Product name"
          autoCapitalize="words"
          style={{ borderWidth: 1, borderColor: '#aaa', padding: 10 }}
        />

        <TextInput
          value={price}
          onChangeText={setPrice}
          placeholder="Price (PHP)"
          keyboardType="decimal-pad"
          style={{ borderWidth: 1, borderColor: '#aaa', padding: 10 }}
        />

        <TextInput
          value={stockQuantity}
          onChangeText={setStockQuantity}
          placeholder="Stock quantity"
          keyboardType="number-pad"
          style={{ borderWidth: 1, borderColor: '#aaa', padding: 10 }}
        />

        {formError ? <Text>{formError}</Text> : null}

        <Button
          title={saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
          disabled={saving || !store}
          onPress={() => void save()}
        />

        {editingId ? (
          <Button title="Cancel edit" onPress={resetForm} />
        ) : null}
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        }
        ListEmptyComponent={<Text>No products in your inventory yet.</Text>}
        renderItem={({ item }) => (
          <View
            style={{
              borderWidth: 1,
              borderColor: '#ccc',
              padding: 12,
              marginBottom: 8,
              gap: 5,
            }}
          >
            <Text style={{ fontWeight: '600' }}>{item.name}</Text>
            <Text>Price: ₱{Number(item.price).toFixed(2)}</Text>
            <Text>Stock: {item.stockQuantity}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Edit" onPress={() => beginEdit(item)} />
              <Button title="Delete" color="#b00020" onPress={() => confirmDelete(item)} />
            </View>
          </View>
        )}
      />
    </View>
  );
}
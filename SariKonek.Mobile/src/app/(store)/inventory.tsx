
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  View,
  Image,
  Pressable,
  ScrollView,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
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

// Design colors
const theme = {
  background: '#FFF9F2',
  card: '#FFFFFF',
  primary: '#E97845',
  primaryLight: '#FFF0E5',
  text: '#493B34',
  muted: '#A99B91',
  border: '#F0D7C3',
  danger: '#D9534F',
  green: '#7AAB64',
};

export default function StoreInventoryScreen() {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');

  // New UI states
  const [formVisible, setFormVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Products' | 'Reviews'>('Products');

  // Reset the form
  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setStockQuantity('');
    setFormError('');
    setFormVisible(false);
  };

  // Retrieve store and products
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

  // Load inventory when screen opens
  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  // Refresh inventory
  const refresh = () => {
    setRefreshing(true);
    void loadInventory();
  };

  // Open Add Product form
  const openAddForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setStockQuantity('0');
    setFormError('');
    setFormVisible(true);
  };

  // Open Edit Product form
  const beginEdit = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setStockQuantity(String(product.stockQuantity));
    setFormError('');
    setFormVisible(true);
  };

  // Increase quantity
  const increaseQuantity = () => {
    const current = Number(stockQuantity) || 0;
    setStockQuantity(String(current + 1));
  };

  // Decrease quantity
  const decreaseQuantity = () => {
    const current = Number(stockQuantity) || 0;

    if (current > 0) {
      setStockQuantity(String(current - 1));
    }
  };

  // Save product
  const save = async () => {
    if (!store || saving) return;

    const parsedPrice = Number(price);
    const parsedStock = Number(stockQuantity);

    if (!name.trim()) {
      setFormError('Enter a product name.');
      return;
    }

    if (!price.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError('Enter a valid price of zero or more.');
      return;
    }

    if (
      stockQuantity.trim() === '' ||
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

  // Delete product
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

  // Search products
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Loading state
  if (loading) {
    return <LoadingState message="Loading inventory..." />;
  }

  // Initial error state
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
    <View style={styles.container}>

      {/* MAIN INVENTORY SCREEN */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Store Profile</Text>

          <Pressable
            style={styles.settingsButton}
            onPress={() => Alert.alert('Settings', 'Store settings')}
          >
            <Text style={styles.settingsIcon}>⚙</Text>
          </Pressable>
        </View>

        {/* Store Profile */}
        <View style={styles.profileCard}>

          <View style={styles.storePicture}>
            <Text style={styles.storePictureText}>🏪</Text>
          </View>

          <View style={styles.storeInformation}>
            <Text style={styles.storeName}>Your Store</Text>
            <Text style={styles.storeSubtitle}>Sari-Sari Store</Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.orderInformation}>
            <Text style={styles.orderLabel}>Completed Orders</Text>
            <Text style={styles.orderCount}>—</Text>
            <Text style={styles.rating}>★ —</Text>
          </View>

        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>

          <Pressable
            style={[
              styles.tab,
              activeTab === 'Products' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('Products')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'Products' && styles.activeTabText,
              ]}
            >
              Products
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.tab,
              activeTab === 'Reviews' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('Reviews')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'Reviews' && styles.activeTabText,
              ]}
            >
              Reviews
            </Text>
          </Pressable>

        </View>

        {/* Products tab */}
        {activeTab === 'Products' && (
          <View>

            {/* Search and Add */}
            <View style={styles.searchRow}>

              <View style={styles.searchBox}>
                <Text style={styles.searchIcon}>⌕</Text>

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search a Product"
                  placeholderTextColor={theme.muted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              <Pressable
                style={styles.addButton}
                onPress={openAddForm}
              >
                <Text style={styles.addButtonText}>+ Add</Text>
                <Text style={styles.addButtonText}>Product</Text>
              </Pressable>

            </View>

            {/* Inline loading error */}
            {error !== '' && (
              <Pressable
                onPress={() => {
                  setLoading(true);
                  void loadInventory();
                }}
                style={styles.inlineError}
              >
                <Text style={styles.errorText}>
                  {error} Tap to retry.
                </Text>
              </Pressable>
            )}

            {/* Empty inventory */}
            {filteredProducts.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📦</Text>

                <Text style={styles.emptyTitle}>
                  {searchQuery ? 'No products found' : 'No products yet'}
                </Text>

                <Text style={styles.emptySubtitle}>
                  {searchQuery
                    ? 'Try searching for another product.'
                    : 'Start adding products to your store.'}
                </Text>

                {!searchQuery && (
                  <Pressable
                    style={styles.emptyAddButton}
                    onPress={openAddForm}
                  >
                    <Text style={styles.emptyAddText}>Add your first product</Text>
                  </Pressable>
                )}
              </View>
            ) : (

              /* Product Grid */
              <View style={styles.productGrid}>
                {filteredProducts.map(product => (
                  <View key={product.id} style={styles.productCard}>

                    {/* Product image placeholder */}
                    <View style={styles.productImage}>
                      <Text style={styles.productImageIcon}>📦</Text>
                    </View>

                    <View style={styles.productDetails}>
                      <Text
                        style={styles.productName}
                        numberOfLines={1}
                      >
                        {product.name}
                      </Text>

                      <Text style={styles.productStock}>
                        Stock: {product.stockQuantity}
                      </Text>

                      <Text style={styles.productPrice}>
                        ₱{Number(product.price).toFixed(2)}
                      </Text>
                    </View>

                    <View style={styles.productActions}>

                      <Pressable
                        style={styles.editButton}
                        onPress={() => beginEdit(product)}
                      >
                        <Text style={styles.editButtonText}>Edit</Text>
                      </Pressable>

                      <Pressable
                        style={styles.deleteButton}
                        onPress={() => confirmDelete(product)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </Pressable>

                    </View>

                  </View>
                ))}
              </View>
            )}

          </View>
        )}

        {/* Reviews tab */}
        {activeTab === 'Reviews' && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>⭐</Text>
            <Text style={styles.emptyTitle}>Store Reviews</Text>
            <Text style={styles.emptySubtitle}>
              Customer reviews will appear here.
            </Text>
          </View>
        )}

      </ScrollView>

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        visible={formVisible}
        transparent
        animationType="fade"
        onRequestClose={resetForm}
      >

        <KeyboardAvoidingView
          style={styles.modalBackground}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

          <View style={styles.formContainer}>

            {/* Form Header */}
            <View style={styles.formHeader}>

              <Pressable onPress={resetForm}>
                <Text style={styles.backButton}>←</Text>
              </Pressable>

              <Text style={styles.formTitle}>
                {editingId ? 'Edit a Product' : 'Add Product'}
              </Text>

            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >

              {/* Product Image Placeholder */}
              <Pressable
                style={styles.uploadBox}
                onPress={() =>
                  Alert.alert(
                    'Product Photo',
                    'Image selection and backend upload have not been connected yet.'
                  )
                }
              >
                <Text style={styles.cameraIcon}>▣</Text>
                <Text style={styles.uploadText}>
                  Tap to upload
                </Text>
                <Text style={styles.uploadText}>
                  Product photo
                </Text>
              </Pressable>

              {/* Product Name */}
              <Text style={styles.inputLabel}>Product Name</Text>

              <TextInput
                style={styles.formInput}
                placeholder="Example: Piattos Green"
                placeholderTextColor={theme.muted}
                value={name}
                onChangeText={setName}
              />

              {/* Price */}
              <Text style={styles.inputLabel}>Price</Text>

              <TextInput
                style={styles.formInput}
                placeholder="₱0.00"
                placeholderTextColor={theme.muted}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />

              {/* Quantity */}
              <Text style={styles.inputLabel}>Quantity</Text>

              <View style={styles.quantityRow}>

                <Pressable
                  style={styles.quantityButton}
                  onPress={decreaseQuantity}
                >
                  <Text style={styles.quantityButtonText}>−</Text>
                </Pressable>

                <Text style={styles.quantityValue}>
                  {stockQuantity || '0'}
                </Text>

                <Pressable
                  style={styles.quantityButton}
                  onPress={increaseQuantity}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </Pressable>

              </View>

              {/* Form Error */}
              {formError !== '' && (
                <Text style={styles.formError}>
                  {formError}
                </Text>
              )}

              {/* Save */}
              <Pressable
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={save}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>

            </ScrollView>

          </View>

        </KeyboardAvoidingView>

      </Modal>

      {/* Bottom Navigation Placeholder */}
      <View style={styles.bottomNavigation}>

        <Pressable style={styles.navItem}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>▣</Text>
          <Text style={[styles.navText, styles.activeNavText]}>Store</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.navIcon}>▤</Text>
          <Text style={styles.navText}>Orders</Text>
        </Pressable>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: theme.background,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 25,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.primary,
  },

  settingsButton: {
    width: 38,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },

  settingsIcon: {
    fontSize: 23,
    color: theme.primary,
  },

  profileCard: {
    backgroundColor: '#FFF4E9',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  storePicture: {
    width: 76,
    height: 76,
    borderRadius: 9,
    backgroundColor: '#F4E4D4',
    justifyContent: 'center',
    alignItems: 'center',
  },

  storePictureText: {
    fontSize: 34,
  },

  storeInformation: {
    flex: 1,
    marginLeft: 9,
  },

  storeName: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.text,
  },

  storeSubtitle: {
    fontSize: 11,
    color: theme.muted,
    marginTop: 4,
  },

  profileDivider: {
    width: 1,
    height: 58,
    backgroundColor: theme.border,
    marginHorizontal: 9,
  },

  orderInformation: {
    alignItems: 'center',
    flex: 1,
  },

  orderLabel: {
    fontSize: 9,
    color: theme.primary,
    textAlign: 'center',
  },

  orderCount: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.text,
    marginVertical: 3,
  },

  rating: {
    fontSize: 10,
    color: theme.text,
  },

  tabContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 13,
  },

  tab: {
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: theme.card,
  },

  activeTab: {
    backgroundColor: theme.primaryLight,
    borderColor: theme.primary,
  },

  tabText: {
    color: theme.text,
    fontSize: 12,
    fontWeight: '600',
  },

  activeTabText: {
    color: theme.primary,
    fontWeight: '800',
  },

  searchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 17,
    alignItems: 'center',
  },

  searchBox: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    backgroundColor: '#FFF4EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  searchIcon: {
    fontSize: 22,
    color: theme.muted,
    marginRight: 6,
  },

  searchInput: {
    flex: 1,
    fontSize: 11,
    color: theme.text,
    paddingVertical: 5,
  },

  addButton: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    height: 42,
    width: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addButtonText: {
    color: theme.text,
    fontSize: 10,
    fontWeight: '700',
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },

  productCard: {
    width: '48%',
    backgroundColor: theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F4E6D9',
    padding: 8,
    marginBottom: 3,
  },

  productImage: {
    height: 112,
    backgroundColor: '#FFF8F1',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  productImageIcon: {
    fontSize: 45,
  },

  productDetails: {
    marginTop: 7,
  },

  productName: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.text,
  },

  productStock: {
    fontSize: 9,
    color: theme.muted,
    marginTop: 3,
  },

  productPrice: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    fontSize: 10,
    color: theme.text,
    fontWeight: '700',
  },

  productActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 9,
    gap: 5,
  },

  editButton: {
    flex: 1,
    backgroundColor: theme.primaryLight,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },

  editButtonText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.primary,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#FFF0EF',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },

  deleteButtonText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.danger,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.text,
  },

  emptySubtitle: {
    fontSize: 12,
    color: theme.muted,
    textAlign: 'center',
    marginTop: 7,
  },

  emptyAddButton: {
    backgroundColor: theme.primary,
    borderRadius: 10,
    padding: 12,
    marginTop: 17,
  },

  emptyAddText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  inlineError: {
    padding: 10,
    backgroundColor: '#FFF0EF',
    borderRadius: 8,
    marginBottom: 12,
  },

  errorText: {
    color: theme.danger,
    fontSize: 12,
  },

  // Modal
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },

  formContainer: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '85%',
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: theme.primary,
    borderRadius: 13,
    padding: 15,
  },

  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  backButton: {
    fontSize: 23,
    color: theme.primary,
    marginRight: 8,
  },

  formTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.primary,
  },

  uploadBox: {
    width: 120,
    height: 135,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFCF8',
    marginBottom: 17,
  },

  cameraIcon: {
    fontSize: 28,
    color: theme.text,
    marginBottom: 9,
  },

  uploadText: {
    fontSize: 11,
    color: theme.text,
    textAlign: 'center',
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.text,
    marginBottom: 5,
    marginTop: 8,
  },

  formInput: {
    height: 39,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    fontSize: 12,
    color: theme.text,
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 3,
  },

  quantityButton: {
    width: 30,
    height: 30,
    backgroundColor: theme.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quantityButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },

  quantityValue: {
    fontSize: 13,
    color: theme.text,
    minWidth: 20,
    textAlign: 'center',
  },

  formError: {
    color: theme.danger,
    fontSize: 11,
    marginTop: 10,
  },

  saveButton: {
    height: 43,
    width: 140,
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  saveButtonText: {
    fontSize: 14,
    color: theme.primary,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5,
  },

  // Bottom navigation
  bottomNavigation: {
    height: 66,
    backgroundColor: '#FFF0E5',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  navIcon: {
    fontSize: 21,
    color: theme.muted,
  },

  activeNavIcon: {
    color: theme.primary,
  },

  navText: {
    fontSize: 10,
    color: theme.muted,
  },

  activeNavText: {
    color: theme.primary,
    fontWeight: '800',
  },

});

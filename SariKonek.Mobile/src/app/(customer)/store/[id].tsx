import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useCart } from '../../../context/CartContext';
import LoadingState from '../../../components/LoadingState';
import ErrorState from '../../../components/ErrorState';
import ProductCard from '../../../components/ProductCard';
import { getProducts } from '../../../services/customer';
import type { Product } from '../../../types';
import { colors, fontSizes, radii, spacing, typography } from '../../../theme';

// ------------------------------------------
// ICONS
// ------------------------------------------

function BackIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 12H5M11 5L4 12L11 19"
        stroke={colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CartIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 4H5.5L7.6 15H18L20 7.5H6.3"
        stroke={colors.primary}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9" cy="19.5" r="1.5" fill={colors.primary} />
      <Circle cx="16.5" cy="19.5" r="1.5" fill={colors.primary} />
    </Svg>
  );
}

function SearchIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="10.8"
        cy="10.8"
        r="7.3"
        stroke={colors.textSecondary}
        strokeWidth="1.7"
      />
      <Path
        d="M16.2 16.2L21 21"
        stroke={colors.textSecondary}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function PinIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 1 1 20 10Z"
        stroke={colors.textPrimary}
        strokeWidth="1.7"
      />
      <Circle cx="12" cy="10" r="2.5" stroke={colors.textPrimary} strokeWidth="1.7" />
    </Svg>
  );
}

function StoreIcon({ size = 72 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d="M7 19L11 8H37L41 19"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M7 19C7 23 13 25 16 20C19 25 23 25 24 20C27 25 32 25 34 20C38 25 42 23 41 19"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M10 23V40H38V23"
        stroke={colors.textSecondary}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Rect
        x="19"
        y="29"
        width="10"
        height="11"
        rx="1"
        stroke={colors.textSecondary}
        strokeWidth="2"
      />
    </Svg>
  );
}

// ------------------------------------------
// SCREEN
// ------------------------------------------

type GridItem = Product | { id: string; spacer: true };

export default function StoreCatalogScreen() {
  // storeName and address are optional. They let the header show the store's
  // details without any extra API call (see the note in the PR description).
  const { id, storeName, address } = useLocalSearchParams<{
    id: string;
    storeName?: string;
    address?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { add, itemCount, storeId } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    if (!id) {
      setError('Store ID is missing.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    setError('');

    try {
      const data = await getProducts(id);
      setProducts(data);
    } catch (e) {
      console.error('Failed to load products:', e);
      setError(e instanceof Error ? e.message : 'Unable to load products.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((p) => p.name.toLowerCase().includes(query));
  }, [products, search]);

  // Pad odd-length lists so a lone product keeps half width (like in the design)
  const gridData = useMemo<GridItem[]>(
    () =>
      filteredProducts.length % 2 === 1
        ? [...filteredProducts, { id: '__spacer__', spacer: true }]
        : filteredProducts,
    [filteredProducts]
  );

  const refresh = () => {
    setRefreshing(true);
    void loadProducts();
  };

  if (loading) {
    return <LoadingState message="Loading products..." />;
  }

  if (error && products.length === 0) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadProducts();
        }}
      />
    );
  }

  const title = storeName || 'Store Catalog';

  return (
    <View style={styles.screen}>
      <FlatList
        data={gridData}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Hero */}
            <View style={[styles.hero, { paddingTop: insets.top }]}>
              <StoreIcon />
              <Text style={styles.heroLabel}>Sari-Sari Store</Text>

              <Pressable
                style={[styles.backButton, { top: insets.top + spacing.xs }]}
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <BackIcon />
                <Text style={styles.backText}>Back</Text>
              </Pressable>

              <Pressable
                style={[styles.cartButton, { top: insets.top + spacing.xs }]}
                onPress={() => router.push('/(customer)/(tabs)/cart')}
                accessibilityRole="button"
                accessibilityLabel={`Open cart, ${itemCount} items`}
              >
                <CartIcon />
                {itemCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {itemCount > 99 ? '99+' : itemCount}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>

            {/* Store info */}
            <View style={styles.infoSection}>
              <Text style={styles.storeTitle} numberOfLines={2}>
                {title}
              </Text>

              {address ? (
                <View style={styles.addressRow}>
                  <PinIcon />
                  <Text style={styles.addressText} numberOfLines={2}>
                    {address}
                  </Text>
                </View>
              ) : null}

              {storeId && storeId !== id ? (
                <View style={styles.notice}>
                  <Text style={styles.noticeText}>
                    Adding an item here will replace the cart from another store.
                  </Text>
                </View>
              ) : null}

              {/* Product search */}
              <View style={styles.searchContainer}>
                <SearchIcon />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search a product"
                  placeholderTextColor={colors.textMuted}
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                />
                {search.length > 0 && (
                  <Pressable
                    onPress={() => setSearch('')}
                    hitSlop={12}
                    accessibilityLabel="Clear search"
                  >
                    <Text style={styles.clearSearch}>✕</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {products.length === 0
                ? 'No products yet'
                : 'No matching products'}
            </Text>
            <Text style={styles.emptyMessage}>
              {products.length === 0
                ? 'This store has not added any products. Check back later.'
                : 'Try a different product name.'}
            </Text>
          </View>
        }
        renderItem={({ item }) =>
          'spacer' in item ? (
            <View style={styles.gridSpacer} />
          ) : (
            <ProductCard product={item} onAdd={() => add(item)} />
          )
        }
      />

      {error !== '' && products.length > 0 && (
        <View style={styles.refreshError}>
          <Text style={styles.refreshErrorText}>
            Unable to refresh products. Pull down to try again.
          </Text>
        </View>
      )}
    </View>
  );
}

// ------------------------------------------
// STYLES
// ------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  listContent: {
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },

  // Hero
  hero: {
    minHeight: 220,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },

  heroLabel: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },

  backButton: {
    position: 'absolute',
    left: spacing.md,
    minHeight: spacing.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.full,
  },

  backText: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },

  cartButton: {
    position: 'absolute',
    right: spacing.md,
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.full,
  },

  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: spacing.xxs,
    borderRadius: radii.full,
    backgroundColor: colors.waveCoral,
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    color: colors.textInverse,
    fontSize: 11,
    fontWeight: '800',
  },

  // Store info
  infoSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },

  storeTitle: {
    ...typography.h2,
    color: colors.textPrimary,
  },

  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  addressText: {
    flex: 1,
    ...typography.caption,
    color: colors.textSecondary,
  },

  notice: {
    backgroundColor: colors.warningLight,
    borderRadius: radii.sm,
    padding: spacing.sm,
  },

  noticeText: {
    color: colors.warning,
    fontSize: fontSizes.xs,
    fontWeight: '600',
    lineHeight: 16,
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    minHeight: spacing.minTouchTarget + 4,
    gap: spacing.sm,
    marginTop: spacing.xs,
  },

  searchInput: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },

  clearSearch: {
    color: colors.textMuted,
    fontSize: fontSizes.lg,
    padding: spacing.xs,
  },

  // Grid
  gridRow: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  gridSpacer: {
    flex: 1,
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },

  emptyTitle: {
    color: colors.textPrimary,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyMessage: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Refresh error
  refreshError: {
    padding: spacing.sm,
    backgroundColor: colors.dangerLight,
  },

  refreshErrorText: {
    color: colors.danger,
    textAlign: 'center',
    fontSize: fontSizes.xs,
  },
});
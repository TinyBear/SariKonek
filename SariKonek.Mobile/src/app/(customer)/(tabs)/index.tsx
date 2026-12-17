import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Keyboard,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useAuth } from '../../../context/AuthContext';
import LoadingState from '../../../components/LoadingState';
import ErrorState from '../../../components/ErrorState';
import FeaturedStoreCarousel from '../../../components/FeaturedStoreCarousel';
import { getStores } from '../../../services/customer';
import type { Store } from '../../../types';
import {
  colors,
  spacing,
  radii,
  fontSizes,
  typography,
} from '../../../theme';

// ------------------------------------------
// ICONS
// ------------------------------------------

function SearchIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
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

function StoreIcon({ size = 42 }: { size?: number }) {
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

function PinIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 1 1 20 10Z"
        stroke={colors.textPrimary}
        strokeWidth="1.7"
      />
      <Circle
        cx="12"
        cy="10"
        r="2.5"
        stroke={colors.textPrimary}
        strokeWidth="1.7"
      />
    </Svg>
  );
}

function UserIcon() {
  return (
    <Svg width={25} height={25} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="8"
        r="3.5"
        stroke={colors.textSecondary}
        strokeWidth="1.6"
      />
      <Path
        d="M4.5 20C4.5 16.5 7.5 14 12 14C16.5 14 19.5 16.5 19.5 20"
        stroke={colors.textSecondary}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ArrowLeftIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12H4M10 5L3 12L10 19"
        stroke={colors.textPrimary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ------------------------------------------
// STORE CARD
// ------------------------------------------

// How many stores rotate in the top highlight
const MAX_FEATURED = 5;

type GridItem = Store | { id: string; spacer: true };

interface StoreCardProps {
  store: Store;
  onPress: () => void;
  wide?: boolean; // full-width version used in search results
}

function StoreCard({ store, onPress, wide = false }: StoreCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.storeCard,
        wide && styles.storeCardWide,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${store.storeName}`}
    >
      <View
        style={[
          styles.storeImagePlaceholder,
          wide && styles.storeImageWide,
        ]}
      >
        <StoreIcon size={46} />
      </View>

      <View style={styles.storeCardInfo}>
        <Text style={styles.storeName} numberOfLines={1}>
          {store.storeName}
        </Text>

        <Text style={styles.storeAddress} numberOfLines={1}>
          {store.address || 'Address not provided'}
        </Text>

        <Text style={styles.viewStoreText}>
          View Store
        </Text>
      </View>
    </Pressable>
  );
}

// ------------------------------------------
// MAIN HOMEPAGE
// ------------------------------------------

export default function CustomerStoresScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [stores, setStores] = useState<Store[]>([]);
  const [search, setSearch] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const firstName =
    user?.fullName?.trim().split(/\s+/)[0] || 'Customer';

  // Fetch stores
  const loadStores = useCallback(async () => {
    setError('');

    try {
      const data = await getStores();
      setStores(data);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load stores.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadStores();
  }, [loadStores]);

  const closeSearch = useCallback(() => {
    Keyboard.dismiss();
    setSearch('');
    setSearchActive(false);
  }, []);

  // Android back button closes search instead of leaving the screen
  useEffect(() => {
    if (!searchActive) return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        closeSearch();
        return true;
      }
    );

    return () => subscription.remove();
  }, [searchActive, closeSearch]);

  // Search filtering
  const filteredStores = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return stores;

    return stores.filter((store) =>
      store.storeName.toLowerCase().includes(query) ||
      (store.address || '').toLowerCase().includes(query)
    );
  }, [stores, search]);

  // Featured store and remaining stores
  const featuredStores = filteredStores.slice(0, MAX_FEATURED);

  // Pad odd-length lists so the last card keeps half width instead of stretching
  const gridData = useMemo<GridItem[]>(
    () =>
      filteredStores.length % 2 === 1
        ? [...filteredStores, { id: '__spacer__', spacer: true }]
        : filteredStores,
    [filteredStores]
  );

  // Store navigation
  const openStore = (id: string) => {
    const store = stores.find((item) => item.id === id);

    router.push({
      pathname: '/(customer)/store/[id]',
      params: {
        id,
        storeName: store?.storeName ?? '',
        address: store?.address ?? '',
      },
    });
  };

  // Pull to refresh
  const refresh = () => {
    setRefreshing(true);
    void loadStores();
  };

  if (loading) {
    return <LoadingState message="Loading stores..." />;
  }

  if (error && stores.length === 0) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void loadStores();
        }}
      />
    );
  }

  // SEARCH VIEW
  if (searchActive) {
    const hasQuery = search.trim().length > 0;

    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.searchHeader}>
          <Pressable
            style={styles.searchBackButton}
            onPress={closeSearch}
            accessibilityRole="button"
            accessibilityLabel="Close search"
          >
            <ArrowLeftIcon />
          </Pressable>

          <View style={[styles.searchContainer, styles.searchContainerFlex]}>
            <TextInput
              style={styles.searchInput}
              placeholder="Find your favorite store..."
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />

            {search.length > 0 ? (
              <Pressable
                onPress={() => setSearch('')}
                hitSlop={12}
                accessibilityLabel="Clear search"
              >
                <Text style={styles.clearSearch}>✕</Text>
              </Pressable>
            ) : (
              <SearchIcon />
            )}
          </View>
        </View>

        <FlatList
          data={hasQuery ? filteredStores : []}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.searchResults}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <StoreIcon size={55} />

              <Text style={styles.emptyTitle}>
                {hasQuery ? 'No matching stores found' : 'Search for a store'}
              </Text>

              <Text style={styles.emptyMessage}>
                {hasQuery
                  ? 'Try searching with a different store name or address.'
                  : 'Type a store name or address to find it.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <StoreCard
              wide
              store={item}
              onPress={() => openStore(item.id)}
            />
          )}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={gridData}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }

        // HOMEPAGE HEADER
        ListHeaderComponent={
          <View>
            {/* Greeting */}
            <View style={styles.header}>
              <View style={styles.greetingContainer}>
                <Text style={styles.greeting}>
                  Magandang Araw!
                </Text>

                <Text style={styles.customerName}>
                  {firstName} ☀️
                </Text>
              </View>

              <Pressable
                style={styles.profileButton}
                onPress={() =>
                  router.push('/(customer)/(tabs)/profile')
                }
                accessibilityRole="button"
                accessibilityLabel="Open profile"
              >
                <UserIcon />
              </Pressable>
            </View>

            {/* Search Bar (opens the search view) */}
            <Pressable
              style={styles.searchContainer}
              onPress={() => setSearchActive(true)}
              accessibilityRole="search"
              accessibilityLabel="Search stores"
            >
              <SearchIcon />
              <Text style={styles.searchPlaceholder}>
                Find your favorite store...
              </Text>
            </Pressable>

            {/* Featured stores (auto-sliding highlight) */}
            <FeaturedStoreCarousel
              stores={featuredStores}
              onPressStore={openStore}
            />

            {/* Store List Heading */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <PinIcon />
                <Text style={styles.sectionTitle}>
                  Sari-Sari Stores
                </Text>
              </View>

              <Text style={styles.storeCount}>
                {filteredStores.length} found
              </Text>
            </View>
          </View>
        }

        // EMPTY STATE
        ListEmptyComponent={
          filteredStores.length === 0 ? (
            <View style={styles.emptyContainer}>
              <StoreIcon size={55} />

              <Text style={styles.emptyTitle}>
                {stores.length === 0
                  ? 'No stores available yet'
                  : 'No matching stores found'}
              </Text>

              <Text style={styles.emptyMessage}>
                {stores.length === 0
                  ? 'Check back later for available sari-sari stores.'
                  : 'Try searching with a different store name or address.'}
              </Text>
            </View>
          ) : undefined
        }

        // STORE CARDS
        renderItem={({ item }) =>
          'spacer' in item ? (
            <View style={styles.gridSpacer} />
          ) : (
            <StoreCard
              store={item}
              onPress={() => openStore(item.id)}
            />
          )
        }
      />

      {error !== '' && stores.length > 0 && (
        <View style={styles.refreshError}>
          <Text style={styles.refreshErrorText}>
            Unable to refresh stores. Pull down to try again.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

// ------------------------------------------
// STYLES
// ------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },

  greetingContainer: {
    gap: spacing.xxs,
  },

  greeting: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    color: colors.primary,
  },

  customerName: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.primary,
  },

  profileButton: {
    width: 54,
    height: 54,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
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
    minHeight: 48,
    gap: spacing.sm,
    marginBottom: spacing.xl,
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

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  sectionTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },

  storeCount: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
  },

  // Store Grid
  gridRow: {
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  storeCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    overflow: 'hidden',
  },

  gridSpacer: {
    flex: 1,
  },

  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },

  storeImagePlaceholder: {
    height: 105,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  storeCardInfo: {
    padding: spacing.sm,
    gap: spacing.xxs,
  },

  storeName: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  storeAddress: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    lineHeight: 16,
  },

  viewStoreText: {
    color: colors.primaryDark,
    fontSize: fontSizes.xs,
    fontWeight: '700',
    marginTop: spacing.xxs,
  },

  // Search view
  searchPlaceholder: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    paddingVertical: spacing.sm,
  },

  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },

  searchBackButton: {
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchContainerFlex: {
    flex: 1,
    marginBottom: 0,
  },

  searchResults: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },

  storeCardWide: {
    flex: 0,
    alignSelf: 'stretch',
    marginBottom: spacing.md,
  },

  storeImageWide: {
    height: 120,
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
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

  // Refresh Error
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
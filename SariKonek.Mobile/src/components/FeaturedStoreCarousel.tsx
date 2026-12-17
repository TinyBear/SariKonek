import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import type { Store } from '../types';
import { colors, fontSizes, radii, spacing } from '../theme';

const AUTO_ADVANCE_MS = 4500;

function StoreIcon({ size = 65 }: { size?: number }) {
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

interface FeaturedStoreCarouselProps {
  stores: Store[];
  onPressStore: (id: string) => void;
}

export default function FeaturedStoreCarousel({
  stores,
  onPressStore,
}: FeaturedStoreCarouselProps) {
  const { width } = useWindowDimensions();
  // The parent list has spacing.md padding on both sides
  const slideWidth = width - spacing.md * 2;

  const listRef = useRef<FlatList<Store>>(null);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const count = stores.length;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  // If the list shrinks (for example while searching), go back to the first slide
  useEffect(() => {
    if (index >= count) {
      setIndex(0);
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [count, index]);

  // Auto-advance. The timer restarts after every slide change, including manual swipes.
  useEffect(() => {
    if (count < 2 || dragging || reduceMotion) return;

    const timer = setTimeout(() => {
      const next = (index + 1) % count;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setIndex(next);
    }, AUTO_ADVANCE_MS);

    return () => clearTimeout(timer);
  }, [index, count, dragging, reduceMotion]);

  const syncIndex = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / slideWidth);
    setIndex(Math.min(Math.max(next, 0), Math.max(count - 1, 0)));
    setDragging(false);
  };

  if (count === 0) return null;

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={listRef}
        data={stores}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, i) => ({
          length: slideWidth,
          offset: slideWidth * i,
          index: i,
        })}
        onScrollBeginDrag={() => setDragging(true)}
        onScrollEndDrag={syncIndex}
        onMomentumScrollEnd={syncIndex}
        onScrollToIndexFailed={() => {}}
        renderItem={({ item }) => (
          <View style={{ width: slideWidth }}>
            <View style={styles.card}>
              <View style={styles.image}>
                <StoreIcon />
                <Text style={styles.imageLabel}>Sari-Sari Store</Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>
                  {item.storeName}
                </Text>

                <Text style={styles.address} numberOfLines={2}>
                  {item.address || 'Address not provided'}
                </Text>

                <Pressable
                  style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => onPressStore(item.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`View ${item.storeName}`}
                >
                  <Text style={styles.buttonText}>View Store</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />

      {count > 1 && (
        <View
          style={styles.dots}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {stores.map((store, i) => (
            <View
              key={store.id}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.xl,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: colors.primaryLight,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.md,
    minHeight: 155,
  },

  image: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },

  imageLabel: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },

  info: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },

  name: {
    color: colors.textPrimary,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },

  address: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },

  button: {
    alignSelf: 'flex-start',
    minHeight: spacing.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    marginTop: spacing.xs,
  },

  buttonPressed: {
    backgroundColor: colors.primaryDark,
  },

  buttonText: {
    color: colors.textInverse,
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.border,
  },

  dotActive: {
    width: 20,
    backgroundColor: colors.waveCoral,
  },
});
import { ColorValue, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, fontSizes, spacing } from '../../../theme';

// ------------------------------------------
// TAB ICONS
// ------------------------------------------

interface IconProps {
  color: ColorValue;
  size?: number;
}

function HomeIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11L12 4L20 11V20H14.5V14H9.5V20H4V11Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
}


function CartIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2.5 3H4.5L7.2 14.2C7.4 15 8.1 15.5 8.9 15.5H18.2C19 15.5 19.7 15 19.9 14.2L21.5 7H6"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9.5" cy="19.5" r="1.2" stroke={color} strokeWidth="1.8" />
      <Circle cx="18" cy="19.5" r="1.2" stroke={color} strokeWidth="1.8" />
    </Svg>
  );
}


function ScanIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8M16 4H18.5C19.3 4 20 4.7 20 5.5V8M20 16V18.5C20 19.3 19.3 20 18.5 20H16M8 20H5.5C4.7 20 4 19.3 4 18.5V16"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <Path d="M4 12H20" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
    </Svg>
  );
}

function OrdersIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="3.5" width="14" height="17" rx="2.5" stroke={color} strokeWidth="1.8" />
      <Path
        d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H12.5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function ProfileIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="3.6" stroke={color} strokeWidth="1.8" />
      <Path
        d="M4.5 20C4.5 16.5 7.5 14 12 14C16.5 14 19.5 16.5 19.5 20"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

// ------------------------------------------
// LAYOUT
// ------------------------------------------

export default function CustomerTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, spacing.xs);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: styles.label,
        tabBarStyle: [
          styles.tabBar,
          { height: 60 + bottomInset, paddingBottom: bottomInset },
        ],
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false, // the homepage draws its own greeting header
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <CartIcon color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan to Order',
          headerShown: false, // the scan screen draws its own title
          tabBarActiveTintColor: colors.primary,
          tabBarIcon: ({ focused }) => (
            <View style={[styles.scanButton, focused && styles.scanButtonActive]}>
              <ScanIcon color={colors.textInverse} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: 'History',
          headerShown: false, // the history screen draws its own title
          tabBarIcon: ({ color }) => <OrdersIcon color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerShown: false, // the profile screen draws its own title
          tabBarIcon: ({ color }) => <ProfileIcon color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: spacing.xs,
  },

  label: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },

  header: {
    backgroundColor: colors.background,
  },

  headerTitle: {
    color: colors.textPrimary,
    fontWeight: '700',
  },

  scanButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginTop: -spacing.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background,
  },

  scanButtonActive: {
    backgroundColor: colors.primaryDark,
  },
});
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import ConfirmDialog from '../../../components/ConfirmDialog';
import { useAuth } from '../../../context/AuthContext';
import { colors, fontSizes, radii, spacing, typography } from '../../../theme';

// ------------------------------------------
// ICONS
// ------------------------------------------

function UserIcon({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="3.6" stroke={colors.primary} strokeWidth="1.8" />
      <Path
        d="M4.5 20C4.5 16.5 7.5 14 12 14C16.5 14 19.5 16.5 19.5 20"
        stroke={colors.primary}
        strokeWidth="1.8"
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
        stroke={colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function InfoIcon({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
      <Path d="M12 11V16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="12" cy="8" r="1" fill={color} />
    </Svg>
  );
}

function LogoutIcon({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 4H6.5C5.7 4 5 4.7 5 5.5V18.5C5 19.3 5.7 20 6.5 20H10"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M10 12H20M16 8L20 12L16 16"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ------------------------------------------
// HELPERS
// ------------------------------------------

// There is no profile photo yet, so show the person's initials instead
function getInitials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return `${parts[0][0]}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

// ------------------------------------------
// MENU ROW
// ------------------------------------------

interface MenuRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  accent?: boolean;
  onPress: () => void;
}

function MenuRow({ icon, title, subtitle, accent, onPress }: MenuRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {icon}
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, accent && styles.rowTitleAccent]}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

// ------------------------------------------
// SCREEN
// ------------------------------------------

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();

  const [view, setView] = useState<'menu' | 'account'>('menu');
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Android back button returns from Account Information to the menu
  useEffect(() => {
    if (view !== 'account') return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setView('menu');
        return true;
      }
    );

    return () => subscription.remove();
  }, [view]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        {view === 'account' && (
          <Pressable
            style={styles.backButton}
            onPress={() => setView('menu')}
            accessibilityRole="button"
            accessibilityLabel="Back to profile"
          >
            <ArrowLeftIcon />
          </Pressable>
        )}
        <Text style={styles.title}>Profile</Text>
        <UserIcon />
      </View>

      {/* Avatar */}
      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.fullName)}</Text>
        </View>
      </View>

      {view === 'menu' ? (
        <View style={styles.menu}>
          <MenuRow
            icon={<InfoIcon color={colors.textPrimary} />}
            title="Account Information"
            subtitle="Name and email address"
            onPress={() => setView('account')}
          />

          <MenuRow
            icon={<LogoutIcon color={colors.waveCoral} />}
            title="Log Out"
            accent
            onPress={() => setConfirmLogout(true)}
          />
        </View>
      ) : (
        <View style={styles.menu}>
          <View style={styles.fieldCard}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldValue} selectable>
                {user?.fullName || '—'}
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.fieldBox}>
              <Text style={styles.fieldValue} selectable>
                {user?.email || '—'}
              </Text>
            </View>
          </View>
        </View>
      )}

      <ConfirmDialog
        visible={confirmLogout}
        message="Are you sure you want to Log Out?"
        confirmLabel="Log Out"
        cancelLabel="Cancel"
        busy={loggingOut}
        onConfirm={() => void handleLogout()}
        onCancel={() => setConfirmLogout(false)}
      />
    </SafeAreaView>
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },

  backButton: {
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    marginLeft: -spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    ...typography.h1,
    fontWeight: '800',
    color: colors.waveCoral,
  },

  // Avatar
  avatarWrapper: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },

  avatar: {
    width: 132,
    height: 132,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: colors.waveCoral,
    fontSize: 44,
    fontWeight: '800',
  },

  // Menu
  menu: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 60,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
  },

  rowPressed: {
    backgroundColor: colors.surfaceMuted,
  },

  rowText: {
    flex: 1,
  },

  rowTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  rowTitleAccent: {
    color: colors.waveCoral,
  },

  rowSubtitle: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },

  // Account information
  fieldCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },

  fieldLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },

  fieldBox: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    minHeight: spacing.minTouchTarget,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
  },

  fieldValue: {
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },
});
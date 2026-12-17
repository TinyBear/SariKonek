import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';

import LoadingState from '../../../components/LoadingState';
import { getStoreByQr } from '../../../services/customer';
import { colors, fontSizes, radii, spacing, typography } from '../../../theme';

const IDLE_MESSAGE = 'Point the camera at a store QR code.';

// Corner bracket sizes (matches the design: separate bars just outside the frame)
const BAR_THICKNESS = 5;
const BAR_LENGTH = 48;
const BAR_OFFSET = 10;

// Dark overlay around the scan window (brown, from the theme)
const MASK_COLOR = `${colors.textPrimary}B3`;

// ------------------------------------------
// CORNER BRACKETS
// ------------------------------------------

type CornerPosition = 'tl' | 'tr' | 'bl' | 'br';

function Corner({ position }: { position: CornerPosition }) {
  const top = position[0] === 't';
  const left = position[1] === 'l';

  const horizontal: ViewStyle = {
    width: BAR_LENGTH,
    height: BAR_THICKNESS,
    ...(top ? { top: -BAR_OFFSET } : { bottom: -BAR_OFFSET }),
    ...(left ? { left: 0 } : { right: 0 }),
  };

  const vertical: ViewStyle = {
    width: BAR_THICKNESS,
    height: BAR_LENGTH,
    ...(top ? { top: 0 } : { bottom: 0 }),
    ...(left ? { left: -BAR_OFFSET } : { right: -BAR_OFFSET }),
  };

  return (
    <>
      <View style={[styles.bar, horizontal]} />
      <View style={[styles.bar, vertical]} />
    </>
  );
}

// ------------------------------------------
// SCREEN
// ------------------------------------------

export default function CustomerScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [message, setMessage] = useState(IDLE_MESSAGE);
  const [busy, setBusy] = useState(false);

  // Start fresh every time the tab comes back into view
  // (for example after returning from a store catalog)
  useFocusEffect(
    useCallback(() => {
      setScanned(false);
      setBusy(false);
      setMessage(IDLE_MESSAGE);
    }, [])
  );

  const frameSize = Math.min(width * 0.62, 280);

  // Permission state still loading
  if (!permission) {
    return <LoadingState message="Checking camera permission..." />;
  }

  // Permission not granted
  if (!permission.granted) {
    return (
      <View style={[styles.permissionScreen, { paddingTop: insets.top }]}>
        <Text style={styles.title}>Scan A QR code in a Sari-Sari Store</Text>

        <View style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Camera access needed</Text>
          <Text style={styles.permissionMessage}>
            Camera permission is required to scan store QR codes.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
            onPress={
              permission.canAskAgain
                ? requestPermission
                : () => void Linking.openSettings()
            }
            accessibilityRole="button"
            accessibilityLabel={
              permission.canAskAgain ? 'Allow camera' : 'Open settings'
            }
          >
            <Text style={styles.primaryButtonText}>
              {permission.canAskAgain ? 'Allow camera' : 'Open settings'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  async function handleScan(data: string) {
    if (scanned || busy) return;

    setScanned(true);
    setBusy(true);
    setMessage('QR code detected. Looking up store...');

    try {
      const store = await getStoreByQr(data);
      router.push({
        pathname: '/(customer)/store/[id]',
        params: {
          id: store.id,
          storeName: store.storeName ?? '',
          address: store.address ?? '',
        },
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Store QR code not found.'
      );
      setBusy(false);
    }
  }

  const hasError = scanned && !busy;

  return (
    <View style={styles.screen}>
      {/* Title */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={styles.title}>Scan A QR code in a Sari-Sari Store</Text>
      </View>

      {/* Camera + overlay */}
      <View style={styles.body}>
        <CameraView
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={
            scanned ? undefined : ({ data }) => void handleScan(data)
          }
        />

        <View style={styles.overlay} pointerEvents="box-none">
          <View style={styles.maskTop} />

          <View style={styles.middleRow}>
            <View style={styles.maskSide} />

            <View style={{ width: frameSize, height: frameSize }}>
              <Corner position="tl" />
              <Corner position="tr" />
              <Corner position="bl" />
              <Corner position="br" />
            </View>

            <View style={styles.maskSide} />
          </View>

          <View style={styles.maskBottom}>
            {hasError ? (
              <View style={styles.errorPill}>
                <Text style={styles.errorText}>{message}</Text>
              </View>
            ) : (
              <View style={styles.statusRow}>
                {busy && <ActivityIndicator color={colors.textInverse} />}
                <Text style={styles.statusText}>{message}</Text>
              </View>
            )}

            {hasError && (
              <Pressable
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.primaryButtonPressed,
                ]}
                onPress={() => {
                  setScanned(false);
                  setMessage(IDLE_MESSAGE);
                }}
                accessibilityRole="button"
                accessibilityLabel="Scan again"
              >
                <Text style={styles.primaryButtonText}>Scan again</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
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

  // Title
  header: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },

  title: {
    ...typography.h1,
    fontWeight: '800',
    color: colors.waveCoral,
  },

  // Camera area
  body: {
    flex: 1,
    backgroundColor: colors.textPrimary,
  },

  overlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
},

  maskTop: {
    flex: 1,
    backgroundColor: MASK_COLOR,
  },

  middleRow: {
    flexDirection: 'row',
  },

  maskSide: {
    flex: 1,
    backgroundColor: MASK_COLOR,
  },

  maskBottom: {
    flex: 1,
    backgroundColor: MASK_COLOR,
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },

  bar: {
    position: 'absolute',
    backgroundColor: colors.waveCoral,
    borderRadius: radii.xs,
  },

  // Status
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  statusText: {
    color: colors.textInverse,
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textAlign: 'center',
  },

  errorPill: {
    backgroundColor: colors.dangerLight,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  errorText: {
    color: colors.danger,
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Buttons
  primaryButton: {
    minHeight: spacing.minTouchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
  },

  primaryButtonText: {
    color: colors.textInverse,
    fontSize: fontSizes.md,
    fontWeight: '700',
  },

  // Permission screen
  permissionScreen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },

  permissionCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: 'center',
  },

  permissionTitle: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  permissionMessage: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
});
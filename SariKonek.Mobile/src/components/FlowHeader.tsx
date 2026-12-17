import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, spacing, typography } from '../theme';

interface FlowHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
}

function ArrowLeftIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12H4M10 5L3 12L10 19"
        stroke={colors.waveCoral}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BagIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 8H18L19 20H5L6 8Z"
        stroke={colors.waveCoral}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M9 8V7C9 5.3 10.3 4 12 4C13.7 4 15 5.3 15 7V8"
        stroke={colors.waveCoral}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function FlowHeader({
  title,
  onBack,
  backLabel = 'Go back',
}: FlowHeaderProps) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          style={styles.backButton}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
        >
          <ArrowLeftIcon />
        </Pressable>
      ) : null}

      <Text style={styles.title}>{title}</Text>
      <BagIcon />
    </View>
  );
}

const styles = StyleSheet.create({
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
});

import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/errors';
import { colors, fontSizes, radii, spacing } from '../../theme';

// --------------------------------------------------
// SVG ICONS
// --------------------------------------------------

type IconName = 'email' | 'lock' | 'eye' | 'eye-off';

function InputIcon({ name }: { name: IconName }) {
  return (
    <Svg
      width={21}
      height={21}
      viewBox="0 0 24 24"
      fill="none"
    >
      {name === 'email' && (
        <>
          <Path
            d="M3 6.5C3 5.67 3.67 5 4.5 5h15c.83 0 1.5.67 1.5 1.5v11c0 .83-.67 1.5-1.5 1.5h-15c-.83 0-1.5-.67-1.5-1.5v-11Z"
            stroke={colors.textMuted}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Path
            d="m4 7 8 6 8-6"
            stroke={colors.textMuted}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {name === 'lock' && (
        <>
          <Path
            d="M6 10V7a6 6 0 0 1 12 0v3"
            stroke={colors.textMuted}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <Path
            d="M5 10h14a1 1 0 0 1 1 1v9H4v-9a1 1 0 0 1 1-1Z"
            stroke={colors.textMuted}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="15"
            r="1.3"
            fill={colors.textMuted}
          />
        </>
      )}

      {name === 'eye' && (
        <>
          <Path
            d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"
            stroke={colors.textPrimary}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="12"
            r="2.5"
            stroke={colors.textPrimary}
            strokeWidth={1.6}
          />
        </>
      )}

      {name === 'eye-off' && (
        <>
          <Path
            d="M3 3l18 18"
            stroke={colors.textPrimary}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Path
            d="M10.6 6.2c.46-.13.93-.2 1.4-.2 6.2 0 9.5 6 9.5 6a13 13 0 0 1-3 3.5M6.2 6.8C3.7 8.3 2.5 12 2.5 12s3.3 6 9.5 6c.9 0 1.7-.15 2.5-.4"
            stroke={colors.textPrimary}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </Svg>
  );
}

// --------------------------------------------------
// DECORATIVE SVG WAVES
// --------------------------------------------------

function TopWave() {
  return (
    <Svg
      width="42%"
      height={175}
      viewBox="0 0 180 175"
      preserveAspectRatio="none"
      style={styles.topWave}
    >
      <Path
        d="
          M0 0
          H180
          C180 57 161 82 122 104
          C74 131 30 133 0 175
          Z
        "
        fill={colors.waveCoral}
      />
    </Svg>
  );
}

function BottomWave() {
  return (
    <Svg
      width="100%"
      height={110}
      viewBox="0 0 400 110"
      preserveAspectRatio="none"
      style={styles.bottomWave}
    >
      <Path
        d="
          M0 72
          C48 42 91 51 133 70
          C181 94 225 72 278 49
          C325 29 366 27 400 47
          L400 110
          L0 110
          Z
        "
        fill={colors.waveCoral}
      />
    </Svg>
  );
}

// --------------------------------------------------
// LOGIN SCREEN
// --------------------------------------------------

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await login(email.trim(), password);
      // Root layout handles navigation after authentication.
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}
    >
      {/* Decorative background */}
      <TopWave />
      <BottomWave />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* BRAND HEADER */}
          <View style={styles.header}>
            <Text style={styles.brandTitle}>
              SariKonek
            </Text>

            <Text style={styles.brandSubtitle}>
              Connects Customer and
              {'\n'}
              Sari-Sari Store
            </Text>
          </View>

          {/* LOGIN FORM */}
          <View style={styles.form}>

            {/* EMAIL FIELD */}
            <View style={styles.inputWrapper}>
              <InputIcon name="email" />

              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="next"
                editable={!submitting}
                accessibilityLabel="Email Address"
              />
            </View>

            {/* PASSWORD FIELD */}
            <View style={styles.inputWrapper}>
              <InputIcon name="lock" />

              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                returnKeyType="done"
                onSubmitEditing={onSubmit}
                editable={!submitting}
                accessibilityLabel="Password"
              />

              <Pressable
                onPress={() => setShowPassword(prev => !prev)}
                style={styles.toggleButton}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                <InputIcon
                  name={showPassword ? 'eye-off' : 'eye'}
                />
              </Pressable>
            </View>

            {/* FORGOT PASSWORD */}
            <View style={styles.forgotContainer}>
              <Text style={styles.forgotText}>
                Forgot Password?
              </Text>
            </View>

            {/* ERROR MESSAGE */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorBadge}>!</Text>
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            )}

            {/* SIGN IN BUTTON */}
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && !submitting && styles.primaryButtonPressed,
                submitting && styles.primaryButtonDisabled,
              ]}
              onPress={onSubmit}
              disabled={submitting}
              accessibilityRole="button"
            >
              {submitting ? (
                <ActivityIndicator color={colors.textInverse} />
              ) : (
                <Text style={styles.primaryButtonText}>
                  Sign In
                </Text>
              )}
            </Pressable>
          </View>

          {/* SIGN UP FOOTER */}
          <View style={styles.footerContainer}>
            <View style={styles.footerPill}>
              <Text style={styles.footerPrompt}>
                Don't have an account?
              </Text>

              <Link href="/(auth)/register" asChild>
                <Pressable
                  hitSlop={8}
                  style={styles.footerLinkButton}
                >
                  <Text style={styles.footerLinkText}>
                    Sign Up →
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },

  // SVG DECORATIONS

  topWave: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
  },

  bottomWave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    zIndex: 0,
  },

  // SCROLL CONTENT

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl * 2,
    paddingBottom: spacing.xxl * 2,
  },

  // HEADER

  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl * 2,
  },

  brandTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
    marginBottom: spacing.sm,
  },

  brandSubtitle: {
    fontSize: fontSizes.lg,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },

  // FORM

  form: {
    gap: spacing.md,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
  },

  input: {
    flex: 1,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    paddingVertical: spacing.md,
    marginLeft: spacing.sm,
  },

  toggleButton: {
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // FORGOT PASSWORD

  forgotContainer: {
    alignItems: 'flex-end',
    marginTop: -spacing.xs,
    marginBottom: spacing.xs,
  },

  forgotText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },

  // ERROR

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.dangerLight,
    borderRadius: radii.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },

  errorBadge: {
    width: 20,
    height: 20,
    borderRadius: radii.full,
    backgroundColor: colors.danger,
    color: colors.textInverse,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 20,
    overflow: 'hidden',
  },

  errorText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.danger,
    fontWeight: '500',
  },

  // SIGN IN BUTTON

  primaryButton: {
    minHeight: 52,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xs,
  },

  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
  },

  primaryButtonDisabled: {
    opacity: 0.7,
  },

  primaryButtonText: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.textInverse,
  },

  // SIGN UP FOOTER

  footerContainer: {
    alignItems: 'center',
    marginTop: spacing.xxl * 2,
  },

  footerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
  },

  footerPrompt: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  footerLinkButton: {
    minHeight: spacing.minTouchTarget,
    justifyContent: 'center',
    paddingLeft: spacing.xxs,
  },

  footerLinkText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.primary,
  },
});

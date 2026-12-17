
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
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../services/errors';
import { colors, fontSizes, radii, spacing } from '../../theme';
import type { Role } from '../../types';

// --------------------------------------------------
// SVG ICONS
// --------------------------------------------------

type IconName =
  | 'user'
  | 'store'
  | 'email'
  | 'lock'
  | 'eye'
  | 'eye-off';

function AppIcon({
  name,
  size = 21,
  color = colors.textMuted,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      {name === 'user' && (
        <>
          <Circle
            cx="12"
            cy="7"
            r="4"
            stroke={color}
            strokeWidth="1.6"
          />
          <Path
            d="M3.5 21v-2.2c0-3.2 3.8-5.3 8.5-5.3s8.5 2.1 8.5 5.3V21h-17Z"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {name === 'store' && (
        <>
          <Path
            d="M3 9.5 5 3h14l2 6.5"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M3 9.5c0 1.7 1.2 3 2.7 3 1.3 0 2.3-.8 2.6-2 .4 1.2 1.4 2 2.7 2s2.3-.8 2.7-2c.3 1.2 1.3 2 2.6 2s2.3-.8 2.7-2c.3 1.2 1.3 2 2.7 2 1.5 0 2.6-1.3 2.6-3"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5.5 12.5V21h13v-8.5"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9 21v-5h6v5"
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      )}

      {name === 'email' && (
        <>
          <Rect
            x="2.5"
            y="4.5"
            width="19"
            height="15"
            rx="2"
            stroke={color}
            strokeWidth="1.5"
          />
          <Path
            d="m3.5 6 8.5 7 8.5-7"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {name === 'lock' && (
        <>
          <Path
            d="M6 10V7a6 6 0 0 1 12 0v3"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <Rect
            x="4"
            y="10"
            width="16"
            height="11"
            rx="1.5"
            stroke={color}
            strokeWidth="1.5"
          />
          <Circle cx="12" cy="15" r="1.2" fill={color} />
        </>
      )}

      {name === 'eye' && (
        <>
          <Path
            d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="12"
            r="2.5"
            stroke={color}
            strokeWidth="1.6"
          />
        </>
      )}

      {name === 'eye-off' && (
        <>
          <Path
            d="M3 3l18 18"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <Path
            d="M10.6 6.2c.46-.13.93-.2 1.4-.2 6.2 0 9.5 6 9.5 6a13 13 0 0 1-3 3.5M6.2 6.8C3.7 8.3 2.5 12 2.5 12s3.3 6 9.5 6c.9 0 1.7-.15 2.5-.4"
            stroke={color}
            strokeWidth="1.6"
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
        d="M0 0 H180 C180 57 161 82 122 104 C74 131 30 133 0 175 Z"
        fill={colors.waveCoral}
      />
    </Svg>
  );
}

function BottomWave() {
  return (
    <Svg
      width="100%"
      height={90}
      viewBox="0 0 400 110"
      preserveAspectRatio="none"
      style={styles.bottomWave}
    >
      <Path
        d="M0 72 C48 42 91 51 133 70 C181 94 225 72 278 49 C325 29 366 27 400 47 L400 110 L0 110 Z"
        fill={colors.waveCoral}
      />
    </Svg>
  );
}

// --------------------------------------------------
// REUSABLE INPUT FIELD
// --------------------------------------------------

type InputFieldProps = {
  icon: IconName;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  showToggle?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
  editable?: boolean;
};

function InputField({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  showToggle = false,
  showPassword = false,
  onTogglePassword,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  returnKeyType = 'next',
  onSubmitEditing,
  editable = true,
}: InputFieldProps) {
  return (
    <View style={styles.inputWrapper}>
      <AppIcon name={icon} />

      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        editable={editable}
      />

      {showToggle && (
        <Pressable
          onPress={onTogglePassword}
          style={styles.toggleButton}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            showPassword ? 'Hide password' : 'Show password'
          }
        >
          <AppIcon
            name={showPassword ? 'eye-off' : 'eye'}
            color={colors.textPrimary}
          />
        </Pressable>
      )}
    </View>
  );
}

// --------------------------------------------------
// REGISTER SCREEN
// --------------------------------------------------

export default function RegisterScreen() {
  const { register } = useAuth();

  // Role selection
  const [role, setRole] = useState<Role>('Customer');

  // Personal information
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');

  // Password information
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Store information
  const [storeName, setStoreName] = useState('');
  const [address, setAddress] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = role === 'StoreOwner';

  const onSubmit = async () => {
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (isOwner && !storeName.trim()) {
      setError('Please enter your store name.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await register({
        email: email.trim(),
        password,
        fullName,
        role,
        storeName: isOwner ? storeName.trim() : undefined,
        address: isOwner ? address.trim() : undefined,
      });

      // Root layout handles navigation after successful registration.
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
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
            <Text style={styles.brandTitle}>SariKonek</Text>
          </View>

          {/* ROLE SELECTOR */}

          <View style={styles.roleContainer}>
            <Pressable
              onPress={() => {
                setRole('Customer');
                setError(null);
              }}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityState={{ selected: role === 'Customer' }}
              style={[
                styles.roleCard,
                role === 'Customer' && styles.roleCardActive,
              ]}
            >
              <AppIcon
                name="user"
                size={35}
                color={colors.textPrimary}
              />

              <Text style={styles.roleText}>Customer</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setRole('StoreOwner');
                setError(null);
              }}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityState={{ selected: role === 'StoreOwner' }}
              style={[
                styles.roleCard,
                role === 'StoreOwner' && styles.roleCardActive,
              ]}
            >
              <AppIcon
                name="store"
                size={35}
                color={colors.textPrimary}
              />

              <Text style={styles.roleText}>Store</Text>
            </Pressable>
          </View>

          {/* REGISTRATION FORM */}

          <View style={styles.form}>

            <InputField
              icon="user"
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
              editable={!submitting}
            />

            <InputField
              icon="user"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
              editable={!submitting}
            />

            <InputField
              icon="lock"
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              showToggle
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(prev => !prev)}
              editable={!submitting}
            />

            <InputField
              icon="lock"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              showToggle
              showPassword={showConfirmPassword}
              onTogglePassword={() => setShowConfirmPassword(prev => !prev)}
              editable={!submitting}
            />

            <InputField
              icon="email"
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="done"
              editable={!submitting}
            />

            {/* STORE OWNER FIELDS */}

            {isOwner && (
              <View style={styles.ownerFields}>
                <Text style={styles.sectionLabel}>
                  Store Information
                </Text>

                <InputField
                  icon="store"
                  placeholder="Store Name"
                  value={storeName}
                  onChangeText={setStoreName}
                  editable={!submitting}
                />

                <View style={styles.inputWrapper}>
                  <AppIcon name="user" />

                  <TextInput
                    style={styles.input}
                    placeholder="Store Address (Optional)"
                    placeholderTextColor={colors.textMuted}
                    value={address}
                    onChangeText={setAddress}
                    editable={!submitting}
                  />
                </View>
              </View>
            )}

            <Text style={styles.passwordHint}>
              Password must contain at least 6 characters.
            </Text>

            {/* ERROR MESSAGE */}

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorBadge}>!</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* CREATE ACCOUNT BUTTON */}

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
                  Create Account
                </Text>
              )}
            </Pressable>
          </View>

          {/* LOGIN FOOTER */}

          <View style={styles.footerContainer}>
            <View style={styles.footerPill}>
              <Text style={styles.footerPrompt}>
                Have an account?
              </Text>

              <Link href="/(auth)/login" asChild>
                <Pressable
                  hitSlop={8}
                  style={styles.footerLinkButton}
                >
                  <Text style={styles.footerLinkText}>
                    Sign In Now →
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

  // DECORATIONS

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
    paddingTop: spacing.xxl * 1.5,
    paddingBottom: spacing.xxl * 2,
  },

  // HEADER

  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  brandTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
  },

  // ROLE SELECTOR

  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xl * 2,
    marginBottom: spacing.md,
  },

  roleCard: {
    flex: 1,
    minHeight: 96,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },

  roleCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },

  roleText: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // FORM

  form: {
    gap: spacing.sm,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.sm,
  },

  input: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
    marginLeft: spacing.xs,
  },

  toggleButton: {
    width: spacing.minTouchTarget,
    height: spacing.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // STORE INFORMATION

  ownerFields: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },

  sectionLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  passwordHint: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xxs,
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
    borderRadius: 10,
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

  // CREATE ACCOUNT

  primaryButton: {
    minHeight: 46,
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
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.textInverse,
  },

  // FOOTER

  footerContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },

  footerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radii.lg,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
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
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primary,
  },
});

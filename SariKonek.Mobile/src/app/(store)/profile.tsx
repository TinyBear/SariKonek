
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

type ProfilePage = 'profile' | 'information';

const COLORS = {
  orange: '#F15A32',
  background: '#FFF8F1',
  card: '#FFFFFF',
  lightOrange: '#FCE6D6',
  border: '#F1D8C6',
  text: '#343434',
  muted: '#888888',
};

export default function StoreOwnerProfileScreen() {
  const { user, logout } = useAuth();

  const [page, setPage] = useState<ProfilePage>('profile');
  const [storeName, setStoreName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  useEffect(() => {
    setStoreName(user?.fullName ?? '');
    setEmail(user?.email ?? '');
  }, [user]);

  const handleLogout = () => {
    Alert.alert(
      'Caution!',
      'Are you sure you want to Log Out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => void logout(),
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Caution!',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Account deletion unavailable',
              'Account deletion has not yet been connected to a backend API.'
            );
          },
        },
      ]
    );
  };

  const handleSaveChanges = () => {
    Alert.alert(
      'Not connected yet',
      'Your changes are currently local only. We need to connect your profile update API before saving them permanently.'
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {page === 'profile' ? (
          <>
            {/* HEADER */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>
                Store Profile
              </Text>
              <Text style={styles.settingsIcon}>⚙</Text>
            </View>

            {/* STORE IMAGE */}
            <View style={styles.profileSection}>
              <View style={styles.storeAvatar}>
                <Text style={styles.storeEmoji}>🏪</Text>
              </View>

              <Text style={styles.storeName}>
                {storeName || 'My Store'}
              </Text>

              <Text style={styles.storeEmail}>
                {email || 'No email available'}
              </Text>
            </View>

            {/* PROFILE MENU */}
            <View style={styles.menuCard}>
              <Pressable
                style={styles.menuItem}
                onPress={() => setPage('information')}
              >
                <Text style={styles.menuIcon}>▤</Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle}>
                    Account Information
                  </Text>
                  <Text style={styles.menuDescription}>
                    Name, Email Address, and other information
                  </Text>
                </View>

                <Text style={styles.arrow}>›</Text>
              </Pressable>

              <View style={styles.separator} />

              <Pressable
                style={styles.menuItem}
                onPress={handleDeleteAccount}
              >
                <Text style={styles.menuIcon}>▢</Text>

                <Text style={styles.menuTitle}>
                  Delete Your Account
                </Text>

                <Text style={styles.arrow}>›</Text>
              </Pressable>

              <View style={styles.separator} />

              <Pressable
                style={styles.menuItem}
                onPress={handleLogout}
              >
                <Text style={[styles.menuIcon, { color: COLORS.orange }]}>
                  ⇥
                </Text>

                <Text style={[styles.menuTitle, { color: COLORS.orange }]}>
                  Log Out
                </Text>

                <Text style={styles.arrow}>›</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            {/* ACCOUNT INFORMATION */}
            <Pressable
              onPress={() => setPage('profile')}
              style={styles.backButton}
            >
              <Text style={styles.backText}>
                ← Store Profile
              </Text>
            </Pressable>

            <View style={styles.profileSection}>
              <View style={styles.storeAvatar}>
                <Text style={styles.storeEmoji}>🏪</Text>
              </View>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Store Name</Text>

              <TextInput
                style={styles.input}
                value={storeName}
                onChangeText={setStoreName}
                placeholder="Enter store name"
                placeholderTextColor={COLORS.muted}
              />

              <Text style={styles.inputLabel}>Email Address</Text>

              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter email address"
                placeholderTextColor={COLORS.muted}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Pressable
                style={styles.saveButton}
                onPress={handleSaveChanges}
              >
                <Text style={styles.saveButtonText}>
                  Save Changes
                </Text>
              </Pressable>
            </View>

            <Text style={styles.warningText}>
              Caution: You can only change your personal
              information once in a month. Thank you!
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 16,
    paddingBottom: 30,
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.orange,
  },

  settingsIcon: {
    fontSize: 21,
    color: COLORS.orange,
  },

  profileSection: {
    alignItems: 'center',
    marginVertical: 20,
  },

  storeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 55,
    backgroundColor: COLORS.lightOrange,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  storeEmoji: {
    fontSize: 48,
  },

  storeName: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  storeEmail: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  menuCard: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },

  menuIcon: {
    fontSize: 19,
    color: COLORS.text,
    width: 23,
    textAlign: 'center',
  },

  menuTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },

  menuDescription: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 4,
  },

  arrow: {
    color: COLORS.muted,
    fontSize: 22,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  backButton: {
    marginBottom: 10,
  },

  backText: {
    fontSize: 17,
    color: COLORS.orange,
    fontWeight: 'bold',
  },

  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  inputLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    padding: 10,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: 15,
    backgroundColor: '#FFFCF9',
  },

  saveButton: {
    backgroundColor: COLORS.orange,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  warningText: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 55,
    paddingHorizontal: 15,
  },
});

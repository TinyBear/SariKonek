import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../context/AuthContext';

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

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Store Profile</Text>
        </View>

        {/* STORE PROFILE */}
        <View style={styles.profileSection}>
          <View style={styles.storeAvatar}>
            <Text style={styles.storeEmoji}>🏪</Text>
          </View>

          <Text style={styles.storeName}>
            {user?.fullName || 'My Store'}
          </Text>

          <Text style={styles.storeEmail}>
            {user?.email || 'No email available'}
          </Text>
        </View>

        {/* PROFILE MENU */}
        <View style={styles.menuCard}>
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
    width: 23,
    textAlign: 'center',
  },

  menuTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },

  arrow: {
    color: COLORS.muted,
    fontSize: 22,
  },
});
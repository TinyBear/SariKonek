import { Text } from 'react-native';
import { Tabs } from 'expo-router';

const ORANGE = '#F15A32';
const PEACH = '#FCE5D6';
const DARK = '#343434';

const icon = (emoji: string) =>
  ({ focused }: { focused: boolean }) => (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
  );

export default function StoreOwnerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ORANGE,
        tabBarInactiveTintColor: DARK,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: PEACH,
          height: 70,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          borderTopWidth: 0,
          position: 'absolute',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'QR', tabBarIcon: icon('📱') }} />
      <Tabs.Screen name="inventory" options={{ title: 'Inventory', tabBarIcon: icon('📦') }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: icon('🧾') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('🕒') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('👤') }} />
    </Tabs>
  );
}
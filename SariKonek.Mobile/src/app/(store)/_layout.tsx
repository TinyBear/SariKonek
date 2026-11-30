import { Tabs } from 'expo-router';

export default function StoreOwnerLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: 'QR', headerTitle: 'My Store QR' }}
      />
      <Tabs.Screen
        name="inventory"
        options={{ title: 'Inventory', headerTitle: 'Inventory' }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: 'Orders', headerTitle: 'Incoming Orders' }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'History', headerTitle: 'Order History' }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', headerTitle: 'Store Profile' }}
      />
    </Tabs>
  );
}
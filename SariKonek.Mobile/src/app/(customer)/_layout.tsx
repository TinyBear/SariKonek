import { Stack } from 'expo-router';

export default function CustomerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="store"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="cart"
        options={{
          headerShown: true,
          title: 'Shopping Cart',
        }}
      />
    </Stack>
  );
}

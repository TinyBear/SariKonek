import { Stack } from 'expo-router';

export default function CustomerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="store" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="order-progress" />
    </Stack>
  );
}
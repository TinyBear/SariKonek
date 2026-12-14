import { Stack } from 'expo-router';

export default function StoreLayout() {
  // The catalog draws its own hero header (back and cart buttons),
  // so the native header is hidden here.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
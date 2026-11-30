import { Stack } from 'expo-router';

export default function StoreLayout() {
  console.log('STORE LAYOUT RENDERED');

  return (
    <Stack
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Store Catalog',
        }}
      />
    </Stack>
  );
}
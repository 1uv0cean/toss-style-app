import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            title: 'ARGO',
            headerShown: false
          }}
        />
        <Stack.Screen
          name="create"
          options={{
            title: 'Create Question',
            presentation: 'modal'
          }}
        />
      </Stack>
    </>
  );
}
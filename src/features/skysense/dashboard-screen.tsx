import { FocusAwareStatusBar } from '@/components/ui';
import { Text, View } from '@/components/ui';

export function DashboardScreen() {
  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-900">
        <Text className="text-2xl font-bold text-neutral-900 dark:text-white">
          SkySense
        </Text>
        <Text className="mt-2 text-neutral-500">Sky Brightness Monitor</Text>
        <Text className="mt-4 text-sm text-neutral-400">
          Dashboard coming soon...
        </Text>
      </View>
    </>
  );
}

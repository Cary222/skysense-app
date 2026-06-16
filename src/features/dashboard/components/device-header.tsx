import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useUniwind } from 'uniwind';
import { Battery, Bluetooth, Wifi } from '@/components/ui/icons';
import { Text } from '@/components/ui/text';
import { useBoundDeviceName } from '@/features/device/use-device-store';
import { useMeasurementStore } from '../hooks/use-measurement-store';

const MOCK_DEVICES = [
  { label: 'STAR', value: 'starbase-01' },
  { label: 'STAR-mini', value: 'starbase-04' },
  { label: 'STAR-pro', value: 'starbase-05' },
];

export function DeviceHeader() {
  const deviceName = useBoundDeviceName() ?? 'STAR';
  const { current } = useMeasurementStore();
  const [showPicker, setShowPicker] = useState(false);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const handleSelect = (_value: string) => {
    setShowPicker(false);
  };

  const iconColor = isDark ? '#888' : '#666';
  const textColor = isDark ? 'text-white' : 'text-black';
  const headerBg = isDark ? 'dark:bg-black' : 'bg-white';

  return (
    <View className={`flex-row items-center justify-between px-4 pt-14 pb-3 ${headerBg}`}>
      <View className="flex-row items-center gap-1">
        <View className="flex-row items-center gap-2">
          <View className="size-2 rounded-full bg-green-500" />
          <Text className={`text-lg ${textColor}`}>{deviceName}</Text>
          <Pressable onPress={() => setShowPicker(v => !v)} hitSlop={8}>
            <View className="rotate-180 transform">
              <Text className={`text-lg ${textColor}`}>^</Text>
            </View>
          </Pressable>
        </View>
      </View>

      <View className="flex-row items-center gap-4">
        <Bluetooth size={18} color={iconColor} />
        <Wifi size={18} color={iconColor} />
        <Battery percent={current.battery} size={24} color={iconColor} />
      </View>

      {showPicker && (
        <View className="absolute top-28 left-4 z-50 rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2">
          {MOCK_DEVICES.map(d => (
            <Pressable
              key={d.value}
              className="py-2"
              onPress={() => handleSelect(d.value)}
            >
              <Text className={d.label === deviceName ? 'text-orange-500' : 'text-white'}>
                {d.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

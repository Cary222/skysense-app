import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useUniwind } from 'uniwind';
import { FocusAwareStatusBar, Text } from '@/components/ui';
import {
  Device as DeviceIcon,
  Settings as SettingsIcon,
  Temperature as TemperatureIcon,
  Wifi as WifiIcon,
} from '@/components/ui/icons';
import { DeviceHeader } from '@/features/dashboard/components/device-header';
import { useBoundDeviceName } from '@/features/device/use-device-store';
import { translate } from '@/lib/i18n';

import { ProfileListItem } from '../components/profile-list-item';

export function ProfileScreen() {
  const router = useRouter();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const iconColor = isDark ? '#B0B0B0' : '#666';
  const boundDeviceName = useBoundDeviceName();
  const deviceValue = boundDeviceName ?? translate('profile.device_value');

  const items: Array<{
    key: string;
    label: string;
    icon: React.ReactNode;
    rightText?: string;
    onPress?: () => void;
  }> = [
    {
      key: 'device',
      label: translate('profile.device'),
      icon: <DeviceIcon color={iconColor} />,
      rightText: deviceValue,
      onPress: () => router.push('/profile/device-detail'),
    },
    {
      key: 'detection_frequency',
      label: translate('profile.detection_frequency'),
      icon: <TemperatureIcon color={iconColor} />,
      rightText: translate('profile.one_minute'),
      onPress: () => router.push('/profile/detection-frequency'),
    },
    {
      key: 'wifi',
      label: translate('profile.wifi'),
      icon: <WifiIcon color={iconColor} />,
      rightText: deviceValue,
      onPress: () => router.push('/profile/wifi-detail'),
    },
    {
      key: 'settings',
      label: translate('profile.settings'),
      icon: <SettingsIcon color={iconColor} />,
      onPress: () => router.push('/profile/settings'),
    },
  ];

  return (
    <>
      <FocusAwareStatusBar />
      <DeviceHeader />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        {/* Header card: avatar + user info + arrow (tap to /profile/account) */}
        <Pressable
          onPress={() => router.push('/profile/account')}
          className="mx-6 mt-6 flex-row items-center rounded-2xl px-4 py-3"
          style={{ backgroundColor: isDark ? 'rgba(228, 228, 228, 0.2)' : 'rgba(0, 0, 0, 0.06)' }}
        >
          {/* Avatar */}
          <View
            className="size-[69px] items-center justify-center rounded-2xl"
            style={{ backgroundColor: isDark ? '#9D9D9D' : '#666' }}
          >
            <Text className="text-2xl text-white">S</Text>
          </View>

          {/* User info */}
          <View className="ml-4 flex-1">
            <Text className={`text-[20px] ${isDark ? 'text-white' : 'text-black'}`}>STAR User</Text>
            <Text className={`mt-1 text-[10px] ${isDark ? 'text-white' : 'text-black'}`} style={{ opacity: 0.7 }}>
              cary@skysense.app
            </Text>
          </View>

          {/* Right arrow */}
          <View className="ml-3 rotate-180">
            <View
              style={{
                borderLeftWidth: 1.5,
                borderBottomWidth: 1.5,
                width: 10,
                height: 10,
                borderColor: isDark ? '#DDDDDD' : '#999',
                transform: [{ rotate: '-45deg' }],
              }}
            />
          </View>
        </Pressable>

        {/* Simple list, no outer gray box */}
        <View className="mt-4">
          {items.map((item, index) => (
            <ProfileListItem
              key={item.key}
              icon={item.icon}
              label={item.label}
              rightText={item.rightText}
              onPress={item.onPress}
              showDivider={index < items.length - 1}
            />
          ))}
        </View>
      </View>
    </>
  );
}

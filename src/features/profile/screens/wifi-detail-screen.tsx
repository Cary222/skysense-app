import * as React from 'react';
import { useUniwind } from 'uniwind';

import { FocusAwareStatusBar, ScreenHeader, Text, View } from '@/components/ui';
import { Wifi as WifiIcon } from '@/components/ui/icons';
import { useBoundDeviceName } from '@/features/device/use-device-store';
import { translate } from '@/lib/i18n';

const FALLBACK_DEVICE_NAME = 'star';

type WifiDetail = {
  label: string;
  value: string;
};

export function WifiDetailScreen() {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const boundDeviceName = useBoundDeviceName();
  const deviceName = boundDeviceName ?? FALLBACK_DEVICE_NAME;

  const textColor = isDark ? 'text-white' : 'text-black';
  const dividerColor = isDark ? '#FFFFFF' : '#000000';
  const cardBg = isDark ? 'rgba(228, 228, 228, 0.2)' : 'rgba(0, 0, 0, 0.06)';
  const iconColor = isDark ? '#F5F5F5' : '#666';

  const details: WifiDetail[] = [
    {
      label: translate('wifi_detail.ssid'),
      value: deviceName,
    },
    {
      label: translate('wifi_detail.ip_address'),
      value: '192.168.1.100',
    },
    {
      label: translate('wifi_detail.subnet_mask'),
      value: '255.255.255.0',
    },
    {
      label: translate('wifi_detail.mac_address'),
      value: '00:1B:44:11:3A:B7',
    },
    {
      label: translate('wifi_detail.signal_strength'),
      value: 'Strong',
    },
  ];

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <ScreenHeader title={translate('wifi_detail.title')} />

        {/* Card with detail rows */}
        <View
          className="mx-5 mt-2 rounded-[15px] px-6 py-5"
          style={{ backgroundColor: cardBg }}
        >
          {details.map((detail, index) => (
            <DetailRow
              key={detail.label}
              label={detail.label}
              value={detail.value}
              showDivider={index < details.length - 1}
              textColor={textColor}
              dividerColor={dividerColor}
              iconColor={iconColor}
            />
          ))}
        </View>
      </View>
    </>
  );
}

type DetailRowProps = {
  label: string;
  value: string;
  showDivider?: boolean;
  textColor: string;
  dividerColor: string;
  iconColor: string;
};

function DetailRow({
  label,
  value,
  showDivider,
  textColor,
  dividerColor,
  iconColor,
}: DetailRowProps) {
  return (
    <>
      <View className="flex-row items-center justify-between pb-3">
        <Text className={`text-[16px] ${textColor}`}>{label}</Text>
        <View className="flex-row items-center gap-2">
          <Text className={`text-right text-[16px] ${textColor}`}>{value}</Text>
          <WifiIcon color={iconColor} size={24} />
        </View>
      </View>
      {showDivider
        ? (
            <View
              style={{
                height: 0.5,
                backgroundColor: dividerColor,
                opacity: 0.5,
                marginBottom: 12,
              }}
            />
          )
        : null}
    </>
  );
}

import { useUniwind } from 'uniwind';

import { FocusAwareStatusBar, ScreenHeader, Text, View } from '@/components/ui';
import { useBoundDeviceName } from '@/features/device/use-device-store';
import { translate } from '@/lib/i18n';

const FALLBACK_DEVICE_NAME = 'star';
const FALLBACK_VERSION = '1.0';

type DetailRowProps = {
  label: string;
  value: string;
  showDivider?: boolean;
  labelColor: string;
  valueColor: string;
  dividerColor: string;
};

function DetailRow({
  label,
  value,
  showDivider,
  labelColor,
  valueColor,
  dividerColor,
}: DetailRowProps) {
  return (
    <>
      <View className="flex-row items-center justify-between pb-3">
        <Text className={`text-[16px] ${labelColor}`}>{label}</Text>
        <Text className={`text-right text-[16px] ${valueColor}`}>{value}</Text>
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

export function DeviceDetailScreen() {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const boundDeviceName = useBoundDeviceName();
  const deviceName = boundDeviceName ?? FALLBACK_DEVICE_NAME;

  const textColor = isDark ? 'text-white' : 'text-black';
  const dividerColor = isDark ? '#FFFFFF' : '#000000';
  const cardBg = isDark ? 'rgba(228, 228, 228, 0.2)' : 'rgba(0, 0, 0, 0.06)';

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <ScreenHeader title={translate('device_detail.title')} />

        {/* Card with detail rows */}
        <View
          className="mx-5 mt-2 rounded-[15px] px-6 py-5"
          style={{ backgroundColor: cardBg }}
        >
          <DetailRow
            label={translate('device_detail.name')}
            value={deviceName}
            showDivider
            labelColor={textColor}
            valueColor={textColor}
            dividerColor={dividerColor}
          />
          <DetailRow
            label={translate('device_detail.version')}
            value={FALLBACK_VERSION}
            showDivider
            labelColor={textColor}
            valueColor={textColor}
            dividerColor={dividerColor}
          />
          <DetailRow
            label={translate('device_detail.model_name')}
            value={deviceName}
            showDivider
            labelColor={textColor}
            valueColor={textColor}
            dividerColor={dividerColor}
          />
          <DetailRow
            label={translate('device_detail.model_number')}
            value={deviceName}
            showDivider
            labelColor={textColor}
            valueColor={textColor}
            dividerColor={dividerColor}
          />
          <DetailRow
            label={translate('device_detail.serial_number')}
            value={deviceName}
            labelColor={textColor}
            valueColor={textColor}
            dividerColor={dividerColor}
          />
        </View>
      </View>
    </>
  );
}

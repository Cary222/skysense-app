import { View } from 'react-native';

import { useUniwind } from 'uniwind';
import { Droplet, Temperature } from '@/components/ui/icons';
import { Text } from '@/components/ui/text';
import { translate } from '@/lib/i18n';
import { useMeasurementStore } from '../hooks/use-measurement-store';

function SensorCard({
  icon,
  value,
  unit,
  label,
  isDark,
}: {
  icon: React.ReactNode;
  value: string;
  unit: string;
  label: string;
  isDark: boolean;
}) {
  const cardBg = isDark ? 'bg-[#1A1A1A]' : 'bg-neutral-100';
  const dividerBg = isDark ? 'bg-[#2C2C2C]' : 'bg-neutral-200';
  const primaryText = isDark ? 'text-white' : 'text-black';
  const secondaryText = isDark ? 'text-charcoal-400' : 'text-neutral-500';

  return (
    <View className={`flex-1 overflow-hidden rounded-[15px] ${cardBg}`}>
      <View className="items-center px-3 pt-4">
        {icon}
        <View className="mt-2 flex-row items-baseline gap-0.5">
          <Text className={`text-[26px] ${primaryText}`}>{value}</Text>
          <Text className={`text-[14px] ${secondaryText}`}>{unit}</Text>
        </View>
        <Text className={`mt-1 text-[12px] ${secondaryText}`}>{label}</Text>
      </View>
      <View className={`m-3 h-px ${dividerBg}`} />
    </View>
  );
}

export function SensorTripod() {
  const { current } = useMeasurementStore();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const iconColor = isDark ? '#B0B0B0' : '#666';

  return (
    <View className="mx-4 mt-3 flex-row gap-3">
      <SensorCard
        icon={<Temperature size={28} color={iconColor} />}
        value={current.temperature.toString()}
        unit="℃"
        label={translate('dashboard.temperature')}
        isDark={isDark}
      />
      <SensorCard
        icon={<Droplet size={24} color={iconColor} />}
        value={current.humidity.toString()}
        unit="%"
        label={translate('dashboard.humidity')}
        isDark={isDark}
      />
      <SensorCard
        icon={(
          <View className="items-center justify-center">
            <Text className={`text-[18px] font-bold ${isDark ? 'text-charcoal-300' : 'text-neutral-500'}`}>hPa</Text>
          </View>
        )}
        value={current.pressure.toString()}
        unit=""
        label={translate('dashboard.pressure')}
        isDark={isDark}
      />
    </View>
  );
}

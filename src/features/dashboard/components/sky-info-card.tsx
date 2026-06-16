import { View } from 'react-native';

import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui/text';
import { translate } from '@/lib/i18n';
import { useMeasurementStore } from '../hooks/use-measurement-store';

export function SkyInfoCard() {
  const { current } = useMeasurementStore();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const cardBg = isDark ? 'bg-[#1A1A1A]' : 'bg-neutral-100';
  const dividerBg = isDark ? 'bg-[#2C2C2C]' : 'bg-neutral-200';
  const primaryText = isDark ? 'text-white' : 'text-black';
  const secondaryText = isDark ? 'text-charcoal-400' : 'text-neutral-500';

  return (
    <View className={`mx-4 overflow-hidden rounded-[15px] ${cardBg}`}>
      <View className="px-5 py-6">
        <View className="flex-row items-end justify-between">
          <View>
            <Text className={`text-[80px] leading-[88px] ${primaryText}`}>
              {current.sqm.toFixed(2)}
            </Text>
            <View className="mt-1">
              <Text className={`text-[20px] ${primaryText}`}>{translate('dashboard.quality_sky')}</Text>
              <Text className={`mt-0.5 text-[16px] ${secondaryText}`}>
                {translate('dashboard.unit_sqm')}
              </Text>
            </View>
          </View>
          <Text className={`text-[30px] ${primaryText}`}>SQM</Text>
        </View>
      </View>
      <View className={`mx-5 mb-4 h-px ${dividerBg}`} />
    </View>
  );
}

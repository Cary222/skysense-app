import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';

import { useUniwind } from 'uniwind';
import { FocusAwareStatusBar } from '@/components/ui';
import { DeviceHeader } from './components/device-header';
import { SensorTripod } from './components/sensor-tripod';
import { SkyInfoCard } from './components/sky-info-card';
import { TrendChart } from './components/trend-chart';
import { useMeasurementStore } from './hooks/use-measurement-store';

export function DashboardScreen() {
  const startMock = useMeasurementStore(s => s.startMock);
  const stopMock = useMeasurementStore(s => s.stopMock);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  useEffect(() => {
    startMock();
    return () => stopMock();
  }, [startMock, stopMock]);

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <DeviceHeader />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="mt-3">
            <SkyInfoCard />
          </View>
          <SensorTripod />
          <TrendChart />
        </ScrollView>
      </View>
    </>
  );
}

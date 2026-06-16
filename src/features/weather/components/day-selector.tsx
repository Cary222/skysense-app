import type { LayoutChangeEvent } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import {
  Dimensions,
  FlatList,

  Pressable,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui/text';

const SCREEN_W = Dimensions.get('window').width;
const SIDE_MARGIN = 20;
const CONTAINER_W = SCREEN_W - SIDE_MARGIN * 2;

// Pill: 46px tall, perfectly covers one day slot
const PILL_H = 46;
const DAY_W = Math.floor(CONTAINER_W / 4); // 50px per day slot
const SNAP_INTERVAL = DAY_W;

type DaySelectorProps = {
  days: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export function DaySelector({ days, selectedIndex, onSelect }: DaySelectorProps) {
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList<string>>(null);
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const pillX = useSharedValue(selectedIndex * SNAP_INTERVAL);

  useEffect(() => {
    pillX.value = withSpring(selectedIndex * SNAP_INTERVAL, {
      damping: 18,
      stiffness: 180,
      mass: 0.8,
    });
  }, [selectedIndex, pillX]);

  const handleLayout = useCallback((_e: LayoutChangeEvent) => {
    // no-op: we use fixed dimensions, no dynamic measurement needed
  }, []);

  const animatedPillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));

  const renderItem = useCallback(
    ({ item, index }: { item: string; index: number }) => {
      const isSelected = index === selectedIndex;
      return (
        <Pressable
          onPress={() => onSelect(index)}
          style={{ width: DAY_W, height: PILL_H, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text
            className={`text-[13px] font-semibold ${
              isSelected ? 'text-white' : isDark ? 'text-[#888888]' : 'text-neutral-500'
            }`}
          >
            {item}
          </Text>
        </Pressable>
      );
    },
    [selectedIndex, onSelect, isDark],
  );

  return (
    <View style={{ paddingTop: insets.top + 12, paddingHorizontal: SIDE_MARGIN, marginBottom: 16 }}>
      <View
        style={{ height: PILL_H }}
        onLayout={handleLayout}
      >
        {/* Background track */}
        <View
          className="absolute inset-0 rounded-[22px]"
          style={{ backgroundColor: isDark ? 'rgba(228,228,228,0.2)' : 'rgba(0,0,0,0.08)' }}
        />

        {/* Sliding pill — perfectly covers one day slot */}
        <Animated.View
          className="absolute rounded-[22px]"
          style={[{ width: DAY_W, height: PILL_H, backgroundColor: '#FF9500', top: 0 }, animatedPillStyle]}
        />

        {/* Day labels */}
        <FlatList
          ref={flatListRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          data={days}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderItem}
          contentContainerStyle={{ height: PILL_H }}
          snapToInterval={SNAP_INTERVAL}
          snapToAlignment="start"
          decelerationRate="fast"
          scrollEnabled={false}
        />
      </View>
    </View>
  );
}

import * as React from 'react';
import { Pressable, ScrollView, TextInput } from 'react-native';
import { useUniwind } from 'uniwind';

import {
  FocusAwareStatusBar,
  ScreenHeader,
  Text,
  View,
} from '@/components/ui';
import { translate } from '@/lib/i18n';

const FREQUENCY_OPTIONS = [
  'one_minute',
  'ten_minutes',
  'thirty_minutes',
  'one_hour',
  'two_hours',
] as const;

type FrequencyOption = (typeof FREQUENCY_OPTIONS)[number];

const MAX_HOUR = 23;
const MAX_MINUTE_SECOND = 59;
const MAX_INPUT_LENGTH = 2;

function clampToTwoDigits(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, MAX_INPUT_LENGTH);
  return digits;
}

type TimeInputProps = {
  value: string;
  onChange: (next: string) => void;
  max: number;
  cardBg: string;
  textColorClass: string;
  placeholderColor: string;
};

function TimeInput({
  value,
  onChange,
  max,
  cardBg,
  textColorClass,
  placeholderColor,
}: TimeInputProps) {
  const handleChange = (raw: string) => {
    const sanitized = clampToTwoDigits(raw);
    if (sanitized.length === 0) {
      onChange('');
      return;
    }
    const num = Number.parseInt(sanitized, 10);
    if (Number.isNaN(num)) {
      onChange('');
      return;
    }
    if (num > max) {
      onChange(String(max));
      return;
    }
    onChange(sanitized);
  };

  return (
    <View
      className="h-[49px] w-[67px] items-center justify-center rounded-[15px]"
      style={{ backgroundColor: cardBg }}
    >
      <TextInput
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={MAX_INPUT_LENGTH}
        placeholder="00"
        placeholderTextColor={placeholderColor}
        className={`text-center text-[20px] ${textColorClass}`}
        style={{ padding: 0 }}
        selectTextOnFocus
      />
    </View>
  );
}

type FrequencyRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  showDivider?: boolean;
  textColorClass: string;
  dividerColor: string;
  selectedColor: string;
  unselectedBorderColor: string;
};

function FrequencyRow({
  label,
  selected,
  onPress,
  showDivider,
  textColorClass,
  dividerColor,
  selectedColor,
  unselectedBorderColor,
}: FrequencyRowProps) {
  return (
    <Pressable onPress={onPress} className="active:opacity-70">
      <View className="flex-row items-center justify-between pb-3">
        <Text className={`text-[16px] ${textColorClass}`}>{label}</Text>
        {selected
          ? (
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: selectedColor,
                }}
              />
            )
          : (
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 1.5,
                  borderColor: unselectedBorderColor,
                }}
              />
            )}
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
    </Pressable>
  );
}

export function DetectionFrequencyScreen() {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const [selected, setSelected] = React.useState<FrequencyOption>('one_minute');
  const [hour, setHour] = React.useState('00');
  const [minute, setMinute] = React.useState('00');
  const [second, setSecond] = React.useState('00');

  const textColorClass = isDark ? 'text-white' : 'text-black';
  const dividerColor = isDark ? '#FFFFFF' : '#000000';
  const cardBg = isDark ? 'rgba(228, 228, 228, 0.2)' : 'rgba(0, 0, 0, 0.06)';
  const placeholderColor = isDark ? '#FFFFFF' : '#000000';
  const unselectedBorderColor = isDark ? '#FFFFFF' : '#000000';

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <ScreenHeader title={translate('detection_frequency.title')} />

        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Frequency options card */}
          <View
            className="mx-5 mt-2 rounded-[15px] px-6 py-5"
            style={{ backgroundColor: cardBg }}
          >
            {FREQUENCY_OPTIONS.map((option, index) => (
              <FrequencyRow
                key={option}
                label={translate(`detection_frequency.${option}`)}
                selected={selected === option}
                onPress={() => setSelected(option)}
                showDivider={index < FREQUENCY_OPTIONS.length - 1}
                textColorClass={textColorClass}
                dividerColor={dividerColor}
                selectedColor="#FF8F1C"
                unselectedBorderColor={unselectedBorderColor}
              />
            ))}
          </View>

          {/* Manual setting card */}
          <View
            className="mx-5 mt-4 rounded-[15px] px-6 py-5"
            style={{ backgroundColor: cardBg }}
          >
            <Text className={`pb-3 text-[16px] ${textColorClass}`}>
              {translate('detection_frequency.manual')}
            </Text>

            <View className="flex-row items-end justify-between pt-1">
              <View className="items-center">
                <TimeInput
                  value={hour}
                  onChange={setHour}
                  max={MAX_HOUR}
                  cardBg={cardBg}
                  textColorClass={textColorClass}
                  placeholderColor={placeholderColor}
                />
                <Text className={`pt-2 text-[16px] ${textColorClass}`}>
                  {translate('detection_frequency.hour')}
                </Text>
              </View>

              <View className="items-center">
                <TimeInput
                  value={minute}
                  onChange={setMinute}
                  max={MAX_MINUTE_SECOND}
                  cardBg={cardBg}
                  textColorClass={textColorClass}
                  placeholderColor={placeholderColor}
                />
                <Text className={`pt-2 text-[16px] ${textColorClass}`}>
                  {translate('detection_frequency.minute')}
                </Text>
              </View>

              <View className="items-center">
                <TimeInput
                  value={second}
                  onChange={setSecond}
                  max={MAX_MINUTE_SECOND}
                  cardBg={cardBg}
                  textColorClass={textColorClass}
                  placeholderColor={placeholderColor}
                />
                <Text className={`pt-2 text-[16px] ${textColorClass}`}>
                  {translate('detection_frequency.second')}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

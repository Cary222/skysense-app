import * as React from 'react';
import { useUniwind } from 'uniwind';
import { Pressable, Text, View } from '@/components/ui';
import { ArrowRight } from '@/components/ui/icons';

export type ProfileListItemProps = {
  icon: React.ReactNode;
  label: string;
  rightText?: string;
  onPress?: () => void;
  showDivider?: boolean;
};

export function ProfileListItem({
  icon,
  label,
  rightText,
  onPress,
  showDivider,
}: ProfileListItemProps) {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const labelColor = isDark ? 'text-white' : 'text-black';
  const rightColor = isDark ? 'text-white/70' : 'text-neutral-500';
  const dividerColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const arrowColor = isDark ? '#DDDDDD' : '#999';

  return (
    <View>
      <Pressable
        onPress={onPress}
        className="h-[56px] flex-row items-center justify-between px-6"
      >
        <View className="flex-row items-center gap-3">
          {icon}
          <Text className={`text-[16px] ${labelColor}`}>{label}</Text>
        </View>
        <View className="flex-row items-center gap-3">
          {rightText
            ? (
                <Text className={`text-[14px] ${rightColor}`}>{rightText}</Text>
              )
            : null}
          {onPress && <ArrowRight color={arrowColor} />}
        </View>
      </Pressable>
      {showDivider
        ? (
            <View
              style={{
                height: 0.5,
                backgroundColor: dividerColor,
                opacity: 0.5,
              }}
            />
          )
        : null}
    </View>
  );
}

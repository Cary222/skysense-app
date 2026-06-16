import { Pressable } from 'react-native';
import { useUniwind } from 'uniwind';

import {
  FocusAwareStatusBar,
  ScreenHeader,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import { ArrowRight } from '@/components/ui/icons';
import { translate } from '@/lib/i18n';

const FALLBACK_USERNAME = 'maidy';
const FALLBACK_PHONE = '+86 1234566778';
const FALLBACK_ID = 'ID 0000-8888';
const FALLBACK_EMAIL = '12345678@ss.com';
const FALLBACK_MODEL_VALUE = 'star';
const FALLBACK_SERIAL_VALUE = 'star';
const FALLBACK_DEVICE_TITLE = 'starbase';
const FALLBACK_DEVICE_SUBTITLE = 'STAR';
const FALLBACK_DEVICE_SECONDARY = 'star';

const CARD_BG_DARK = 'rgba(228, 228, 228, 0.2)';
const CARD_BG_LIGHT = 'rgba(0, 0, 0, 0.06)';
const AVATAR_BG_DARK = '#9D9D9D';
const AVATAR_BG_LIGHT = '#D4D4D4';
const EDIT_TAG_BG_DARK = '#6C6C6C';
const EDIT_TAG_BG_LIGHT = '#A8A8A8';
const TILE_BG_DARK = '#9D9D9D';
const TILE_BG_LIGHT = '#D4D4D4';

type RowColors = {
  textColor: string;
  dividerColor: string;
  cardBg: string;
  arrowColor: string;
  tileBg: string;
  editTagBg: string;
};

function getColors(isDark: boolean): RowColors {
  return {
    textColor: isDark ? 'text-white' : 'text-black',
    dividerColor: isDark ? '#FFFFFF' : '#000000',
    cardBg: isDark ? CARD_BG_DARK : CARD_BG_LIGHT,
    arrowColor: isDark ? '#D0D0D0' : '#666',
    tileBg: isDark ? TILE_BG_DARK : TILE_BG_LIGHT,
    editTagBg: isDark ? EDIT_TAG_BG_DARK : EDIT_TAG_BG_LIGHT,
  };
}

function DetailRow({
  label,
  value,
  showArrow,
  showDivider,
  textColor,
  dividerColor,
  arrowColor,
  onPress,
}: {
  label: string;
  value?: string;
  showArrow?: boolean;
  showDivider?: boolean;
  textColor: string;
  dividerColor: string;
  arrowColor: string;
  onPress?: () => void;
}) {
  const Wrapper: React.ElementType = onPress ? Pressable : View;
  return (
    <>
      <Wrapper
        onPress={onPress}
        className="flex-row items-center justify-between py-3 active:opacity-70"
      >
        <Text className={`text-[16px] ${textColor}`}>{label}</Text>
        <View className="flex-row items-center gap-2">
          {value ? <Text className={`text-right text-[16px] ${textColor}`}>{value}</Text> : null}
          {showArrow ? <ArrowRight color={arrowColor} /> : null}
        </View>
      </Wrapper>
      {showDivider
        ? (
            <View style={{ height: 0.5, backgroundColor: dividerColor, opacity: 0.5 }} />
          )
        : null}
    </>
  );
}

function DeviceTileRow({
  title,
  subtitle,
  avatarLetter,
  textColor,
  arrowColor,
  tileBg,
  dividerColor,
  showDivider,
}: {
  title: string;
  subtitle: string;
  avatarLetter: string;
  textColor: string;
  arrowColor: string;
  tileBg: string;
  dividerColor: string;
  showDivider?: boolean;
}) {
  return (
    <>
      <View className="flex-row items-center py-3">
        <View className="size-[45px] items-center justify-center rounded-[5px]" style={{ backgroundColor: tileBg }}>
          <Text className={`text-[16px] ${textColor}`}>{avatarLetter}</Text>
        </View>
        <View className="ml-3 flex-1">
          <Text className={`text-[16px] ${textColor}`}>{title}</Text>
          <Text className={`mt-0.5 text-[10px] ${textColor}`} style={{ opacity: 0.6 }}>{subtitle}</Text>
        </View>
        <ArrowRight color={arrowColor} />
      </View>
      {showDivider
        ? (
            <View style={{ height: 0.5, backgroundColor: dividerColor, opacity: 0.5 }} />
          )
        : null}
    </>
  );
}

function AvatarSection({ textColor, avatarBg, editTagBg }: { textColor: string; avatarBg: string; editTagBg: string }) {
  return (
    <View className="items-center pt-2 pb-6">
      <View className="relative">
        <View className="size-[69px] items-center justify-center rounded-[15px]" style={{ backgroundColor: avatarBg }}>
          <Text className={`text-2xl ${textColor}`}>{FALLBACK_USERNAME.charAt(0).toUpperCase()}</Text>
        </View>
        <View
          className="absolute right-0 -bottom-1 items-center justify-center rounded-b-[15px] px-1.5"
          style={{ backgroundColor: editTagBg, width: 69, height: 16 }}
        >
          <Text className={`text-[8px] ${textColor}`} style={{ opacity: 0.85 }}>
            {translate('account.edit')}
          </Text>
        </View>
      </View>
      <Text className={`mt-3 text-[20px] ${textColor}`}>{FALLBACK_USERNAME}</Text>
      <Text className={`mt-1 text-[10px] ${textColor}`} style={{ opacity: 0.7 }}>{FALLBACK_PHONE}</Text>
      <Text className={`mt-0.5 text-[10px] ${textColor}`} style={{ opacity: 0.7 }}>{FALLBACK_ID}</Text>
    </View>
  );
}

function AccountDetailsCard({ textColor, dividerColor, arrowColor, cardBg }: { textColor: string; dividerColor: string; arrowColor: string; cardBg: string }) {
  return (
    <View className="mx-5 mt-1 rounded-[15px] px-6 py-3" style={{ backgroundColor: cardBg }}>
      <DetailRow label={translate('account.email')} value={FALLBACK_EMAIL} showArrow showDivider textColor={textColor} dividerColor={dividerColor} arrowColor={arrowColor} />
      <DetailRow label={translate('account.password')} showArrow showDivider textColor={textColor} dividerColor={dividerColor} arrowColor={arrowColor} />
      <DetailRow label={translate('account.model_name')} value={FALLBACK_MODEL_VALUE} showDivider textColor={textColor} dividerColor={dividerColor} arrowColor={arrowColor} />
      <DetailRow label={translate('account.model_number')} value={FALLBACK_SERIAL_VALUE} textColor={textColor} dividerColor={dividerColor} arrowColor={arrowColor} />
    </View>
  );
}

function LinkedDevicesCard({ textColor, arrowColor, tileBg, dividerColor, cardBg }: { textColor: string; arrowColor: string; tileBg: string; dividerColor: string; cardBg: string }) {
  return (
    <View className="mx-5 mt-4 rounded-[15px] px-6 py-3" style={{ backgroundColor: cardBg }}>
      <DeviceTileRow title={FALLBACK_DEVICE_TITLE} subtitle={FALLBACK_DEVICE_SUBTITLE} avatarLetter="S" textColor={textColor} arrowColor={arrowColor} tileBg={tileBg} showDivider dividerColor={dividerColor} />
      <DeviceTileRow title={FALLBACK_DEVICE_SECONDARY} subtitle={FALLBACK_DEVICE_SUBTITLE} avatarLetter="S" textColor={textColor} arrowColor={arrowColor} tileBg={tileBg} dividerColor={dividerColor} />
    </View>
  );
}

export function AccountScreen() {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const c = getColors(isDark);

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <ScreenHeader title={translate('account.title')} />
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <AvatarSection textColor={c.textColor} avatarBg={isDark ? AVATAR_BG_DARK : AVATAR_BG_LIGHT} editTagBg={c.editTagBg} />
          <AccountDetailsCard textColor={c.textColor} dividerColor={c.dividerColor} arrowColor={c.arrowColor} cardBg={c.cardBg} />
          <LinkedDevicesCard textColor={c.textColor} arrowColor={c.arrowColor} tileBg={c.tileBg} dividerColor={c.dividerColor} cardBg={c.cardBg} />
        </ScrollView>
      </View>
    </>
  );
}

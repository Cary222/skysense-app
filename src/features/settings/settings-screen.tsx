import Env from 'env';
import { useUniwind } from 'uniwind';

import {
  colors,
  FocusAwareStatusBar,
  ScreenHeader,
  ScrollView,
  View,
} from '@/components/ui';
import {
  Github,
  Rate,
  Share,
  Support,
  Website,
} from '@/components/ui/icons';
import { useAuthStore as useAuth } from '@/features/auth/use-auth-store';
import { translate } from '@/lib/i18n';
import { LanguageItem } from './components/language-item';
import { SettingsContainer } from './components/settings-container';
import { SettingsItem } from './components/settings-item';
import { ThemeItem } from './components/theme-item';

export function SettingsScreen() {
  const signOut = useAuth.use.signOut();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';
  const iconColor = isDark ? colors.neutral[400] : colors.neutral[500];

  return (
    <>
      <FocusAwareStatusBar />
      <View className={`flex-1 ${isDark ? 'bg-black' : 'bg-white'}`}>
        <ScreenHeader title={translate('settings.title')} />
        <ScrollView>
          <View className="flex-1 px-5">
            <SettingsContainer title="settings.generale">
              <LanguageItem />
              <ThemeItem />
            </SettingsContainer>

            <SettingsContainer title="settings.about">
              <SettingsItem
                text="settings.app_name"
                value={Env.EXPO_PUBLIC_NAME}
              />
              <SettingsItem
                text="settings.version"
                value={Env.EXPO_PUBLIC_VERSION}
              />
            </SettingsContainer>

            <SettingsContainer title="settings.support_us">
              <SettingsItem
                text="settings.share"
                icon={<Share color={iconColor} />}
                onPress={() => {}}
              />
              <SettingsItem
                text="settings.rate"
                icon={<Rate color={iconColor} />}
                onPress={() => {}}
              />
              <SettingsItem
                text="settings.support"
                icon={<Support color={iconColor} />}
                onPress={() => {}}
              />
            </SettingsContainer>

            <SettingsContainer title="settings.links">
              <SettingsItem text="settings.privacy" onPress={() => {}} />
              <SettingsItem text="settings.terms" onPress={() => {}} />
              <SettingsItem
                text="settings.github"
                icon={<Github color={iconColor} />}
                onPress={() => {}}
              />
              <SettingsItem
                text="settings.website"
                icon={<Website color={iconColor} />}
                onPress={() => {}}
              />
            </SettingsContainer>

            <View className="my-8">
              <SettingsContainer>
                <SettingsItem text="settings.logout" onPress={signOut} />
              </SettingsContainer>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

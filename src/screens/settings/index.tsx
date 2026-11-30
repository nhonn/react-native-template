import { Button, FieldGroup, Host, Picker, Row, Spacer, Switch, Text } from "@expo/ui";
import { useBottomTabBarHeight } from "expo-router/tabs";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { Toast } from "@/components/common/toast";
import { SafeScreen } from "@/components/layouts/safe-screen";
import { SUPPORTED_LANGUAGES } from "@/i18n";
import { useSettingsStore } from "@/stores/settings";
import { useThemeStore } from "@/theme/stores/useThemeStore";
import type { TextSizePreference } from "@/theme/types";
import type { ValidDateFormat } from "@/types/date";
import { formatDate } from "@/utils/date";
import { env } from "@/utils/env";
import { hasPremiumEntitlement, PAYWALL_PLACEMENTS, presentPaywall, restorePurchases } from "@/utils/revenuecat";

const TEXT_SIZES: readonly TextSizePreference[] = ["smaller", "default", "bigger"];
const DATE_FORMATS: readonly ValidDateFormat[] = ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY/MM/DD"];
const FILL = { flex: 1 } as const;
// Day 31 makes the day/month order of each format obvious in the picker.
const SAMPLE_DATE = new Date(2026, 11, 31);

export function SettingsScreen() {
  const { t } = useTranslation("screens");
  const tabBarHeight = useBottomTabBarHeight();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const hideToast = useCallback(() => setToastMessage(null), []);

  const mode = useThemeStore((s) => s.mode);
  const followSystemTheme = useThemeStore((s) => s.followSystemTheme);
  const language = useSettingsStore((s) => s.language);
  const textSizePreference = useSettingsStore((s) => s.textSizePreference);
  const dateFormat = useSettingsStore((s) => s.dateFormat);
  const premium = useSettingsStore((s) => s.premium);
  const isDark = mode === "dark";

  const handleFollowSystem = (value: boolean) => {
    useThemeStore.getState().setConfig({ followSystemTheme: value, defaultMode: mode });
  };

  const handleUpgrade = async () => {
    const result = await presentPaywall(PAYWALL_PLACEMENTS.subscription);
    if (result.success) {
      setToastMessage(t("settings.subscription.purchased"));
    } else if (!result.cancelled) {
      setToastMessage(t("settings.subscription.paywallFailed"));
    }
  };

  const handleRestore = async () => {
    const result = await restorePurchases();
    if (!result.success) {
      setToastMessage(t("settings.subscription.restoreFailed"));
    } else if (hasPremiumEntitlement(result.customerInfo)) {
      setToastMessage(t("settings.subscription.restored"));
    } else {
      setToastMessage(t("settings.subscription.nothingToRestore"));
    }
  };

  return (
    <SafeScreen>
      <Host colorScheme={isDark ? "dark" : "light"} style={FILL}>
        <FieldGroup>
          <FieldGroup.Section title={t("settings.appearance.title")}>
            <Switch
              label={t("settings.appearance.followSystem")}
              value={followSystemTheme}
              onValueChange={handleFollowSystem}
            />
            <Switch
              disabled={followSystemTheme}
              label={t("settings.appearance.darkMode")}
              value={isDark}
              onValueChange={(value) => useThemeStore.getState().setMode(value ? "dark" : "light")}
            />
          </FieldGroup.Section>

          <FieldGroup.Section title={t("settings.display.title")}>
            <Row alignment="center">
              <Text>{t("settings.display.language")}</Text>
              <Spacer flexible />
              <Picker
                accessibilityLabel={t("settings.display.language")}
                selectedValue={language}
                onValueChange={(code) => useSettingsStore.getState().setLanguage(code)}
              >
                {SUPPORTED_LANGUAGES.map((code) => (
                  <Picker.Item key={code} label={t(`settings.languages.${code}`)} value={code} />
                ))}
              </Picker>
            </Row>
            <Row alignment="center">
              <Text>{t("settings.display.textSize")}</Text>
              <Spacer flexible />
              <Picker
                accessibilityLabel={t("settings.display.textSize")}
                selectedValue={textSizePreference}
                onValueChange={(size) => useSettingsStore.getState().setTextSizePreference(size)}
              >
                {TEXT_SIZES.map((size) => (
                  <Picker.Item key={size} label={t(`settings.textSizes.${size}`)} value={size} />
                ))}
              </Picker>
            </Row>
            <Row alignment="center">
              <Text>{t("settings.display.dateFormat")}</Text>
              <Spacer flexible />
              <Picker
                accessibilityLabel={t("settings.display.dateFormat")}
                selectedValue={dateFormat}
                onValueChange={(format) => useSettingsStore.getState().setDateFormat(format)}
              >
                {DATE_FORMATS.map((format) => (
                  <Picker.Item key={format} label={formatDate(SAMPLE_DATE, format, language)} value={format} />
                ))}
              </Picker>
            </Row>
          </FieldGroup.Section>

          <FieldGroup.Section title={t("settings.subscription.title")}>
            <Row alignment="center">
              <Text>{t("settings.subscription.status")}</Text>
              <Spacer flexible />
              <Text>{premium ? t("settings.subscription.premium") : t("settings.subscription.free")}</Text>
            </Row>
            {premium ? null : (
              <Button label={t("settings.subscription.upgrade")} variant="text" onPress={handleUpgrade} />
            )}
            <Button label={t("settings.subscription.restore")} variant="text" onPress={handleRestore} />
          </FieldGroup.Section>

          <FieldGroup.Section title={t("settings.about.title")}>
            <Row alignment="center">
              <Text>{t("settings.about.version")}</Text>
              <Spacer flexible />
              <Text>{env.appVariant === "production" ? env.appVersion : `${env.appVersion} (${env.appVariant})`}</Text>
            </Row>
          </FieldGroup.Section>
        </FieldGroup>
      </Host>
      <Toast message={toastMessage ?? ""} offsetBottom={tabBarHeight} onHide={hideToast} visible={toastMessage !== null} />
    </SafeScreen>
  );
}

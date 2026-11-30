import { Platform } from "react-native";
import type { CustomerInfo, PurchasesOffering } from "react-native-purchases";
import Purchases, { LOG_LEVEL } from "react-native-purchases";
import RevenueCatUI, { PAYWALL_RESULT } from "react-native-purchases-ui";

import { useSettingsStore } from "@/stores/settings";

import { env } from "./env";
import { logger } from "./logger";

export const PREMIUM_ENTITLEMENT_ID = "premium";
/**
 * Placement identifiers. Each must match a placement in the RevenueCat
 * dashboard so it can show its own offering; an unknown placement falls back
 * to the offering with that id, then the current offering.
 */
export const PAYWALL_PLACEMENTS = {
  /** Shown when a free user hits a feature limit. */
  limit: "feature_limit",
  /** Shown from the settings screen's upgrade row. */
  subscription: "settings",
} as const;
export const ONBOARDING_PLACEMENT = "onboarding_v1";

type PurchaseActionSuccess = { success: true; customerInfo: CustomerInfo };
/** `cancelled` is true when the user closed the paywall without buying. */
type PurchaseActionFailure = { success: false; error: string; cancelled?: boolean };
type PurchaseActionResult = PurchaseActionSuccess | PurchaseActionFailure;

let isConfigured = false;

const getPlatformApiKey = () =>
  Platform.OS === "android" ? env.revenueCatAndroidApiKey : env.revenueCatIosApiKey;

// RevenueCat rejects with plain PurchasesError objects, not Error instances.
const getErrorMessage = (error: unknown, fallback: string) =>
  typeof error === "object" && error !== null && "message" in error && typeof error.message === "string" && error.message
    ? error.message
    : fallback;

const syncPremium = (customerInfo: CustomerInfo) => {
  const hasPremiumAccess = hasPremiumEntitlement(customerInfo);
  useSettingsStore.getState().setIsPremium(hasPremiumAccess);
  return hasPremiumAccess;
};

const resolveOffering = async (placementId: string): Promise<PurchasesOffering | undefined> => {
  const placementOffering = await Purchases.getCurrentOfferingForPlacement(placementId);
  if (placementOffering) {
    return placementOffering;
  }

  const offerings = await Purchases.getOfferings();
  return offerings.all[placementId] ?? offerings.current ?? undefined;
};

const presentPaywallForPlacement = async (
  placementId: string,
  cancelledMessage: string,
  failedMessage: string,
): Promise<PurchaseActionResult> => {
  try {
    const offering = await resolveOffering(placementId);
    const paywallResult = offering
      ? await RevenueCatUI.presentPaywall({ offering })
      : await RevenueCatUI.presentPaywall();

    const customerInfo = await Purchases.getCustomerInfo();
    syncPremium(customerInfo);

    if (paywallResult === PAYWALL_RESULT.PURCHASED || paywallResult === PAYWALL_RESULT.RESTORED) {
      return { success: true, customerInfo };
    }

    if (paywallResult === PAYWALL_RESULT.CANCELLED) {
      return { success: false, error: cancelledMessage, cancelled: true };
    }

    return { success: false, error: failedMessage };
  } catch (error: unknown) {
    logger.error(failedMessage, error);
    return { success: false, error: getErrorMessage(error, failedMessage) };
  }
};

export const initializeRevenueCat = async () => {
  const apiKey = getPlatformApiKey();
  if (!apiKey) {
    logger.warn("Skipping RevenueCat initialization because the platform API key is missing.");
    return;
  }

  if (!isConfigured) {
    if (__DEV__) {
      await Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    }

    Purchases.configure({ apiKey });
    Purchases.addCustomerInfoUpdateListener((customerInfo) => {
      syncPremium(customerInfo);
    });
    isConfigured = true;
  }

  await refreshPremiumStatus();
};

/** Whether the customer has the premium entitlement. */
export const hasPremiumEntitlement = (customerInfo: CustomerInfo) =>
  Boolean(customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID]);

export const restorePurchases = async (): Promise<PurchaseActionResult> => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    syncPremium(customerInfo);
    return { success: true, customerInfo };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Restore failed") };
  }
};

export const getCustomerInfo = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    syncPremium(customerInfo);
    return customerInfo;
  } catch (error) {
    logger.error("Error getting customer info:", error);
    return null;
  }
};

export const refreshPremiumStatus = async (): Promise<boolean> => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return syncPremium(customerInfo);
  } catch (error) {
    logger.error("Error checking subscription status:", error);
    useSettingsStore.getState().setIsPremium(false);
    return false;
  }
};

export const presentPaywall = async (placementId: string = PAYWALL_PLACEMENTS.subscription) => {
  return presentPaywallForPlacement(placementId, "User cancelled paywall", "Failed to present paywall");
};

export const presentOnboardingFlow = async () => {
  return presentPaywallForPlacement(ONBOARDING_PLACEMENT, "User cancelled onboarding", "Failed to present onboarding");
};

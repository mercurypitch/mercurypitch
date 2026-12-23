// ============================================================
// The store, stood in for: the one price a browser cannot ask for
// ============================================================
//
// App Store Connect asks for a picture of the screen that sells the
// subscription. RevenueCat's help says a product loads in testing once its
// details are complete, and this picture is one of them, so the first one
// cannot count on a phone that already shows the price.
//
// The app asks RevenueCat's plugin through Capacitor's native bridge. This
// puts a bridge under the page before the app starts: the platform says ios,
// and that one plugin's calls are answered here. Every other plugin falls
// back to its web half, as it does in a browser. The offer, its words and its
// layout are the app's own.
//
// THE PRICE IS WRITTEN HERE. It has to be the price in App Store Connect on
// the day the picture is taken.

import type { Page } from '@playwright/test'

/** Mercury Pitch Cloud, a month, in the United States. */
export const CLOUD_PRICE = { text: '$4.99', amount: 4.99, currency: 'USD' }

/** The key the shots build carries, so that the app looks for a store. */
export const STAND_IN_STORE_KEY = 'appl_shots'

/** Answer the store's calls for `page`. Call it before the page opens. */
export async function installStandInStore(page: Page): Promise<void> {
  await page.addInitScript((price: typeof CLOUD_PRICE) => {
    const customerInfo = {
      originalAppUserId: '$RCAnonymousID:shots',
      entitlements: { all: {}, active: {} },
      managementURL: null,
    }
    const monthly = {
      identifier: '$rc_monthly',
      packageType: 'MONTHLY',
      offeringIdentifier: 'default',
      product: {
        identifier: 'shots.cloud.monthly',
        title: 'Mercury Pitch Cloud',
        description: '20 songs a month',
        price: price.amount,
        priceString: price.text,
        currencyCode: price.currency,
      },
    }
    const offering = {
      identifier: 'default',
      serverDescription: 'Mercury Pitch Cloud',
      availablePackages: [monthly],
      monthly,
    }
    const answers: Record<string, unknown> = {
      isConfigured: { isConfigured: false },
      configure: undefined,
      setLogLevel: undefined,
      invalidateCustomerInfoCache: undefined,
      addCustomerInfoUpdateListener: 'shots',
      removeCustomerInfoUpdateListener: { wasRemoved: true },
      getCustomerInfo: { customerInfo },
      logIn: { customerInfo, created: false },
      logOut: { customerInfo },
      getOfferings: { current: offering, all: { default: offering } },
    }
    Object.assign(window, {
      CapacitorCustomPlatform: { name: 'ios', plugins: {} },
      Capacitor: {
        PluginHeaders: [
          {
            name: 'Purchases',
            methods: Object.keys(answers).map((name) => ({
              name,
              rtype: 'promise',
            })),
          },
        ],
        nativePromise: (_plugin: string, method: string) =>
          Promise.resolve(answers[method]),
      },
    })
  }, CLOUD_PRICE)
}

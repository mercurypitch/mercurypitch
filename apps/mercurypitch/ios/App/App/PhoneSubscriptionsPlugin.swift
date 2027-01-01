import Capacitor
import StoreKit
import UIKit

// What the phone's own Apple account pays for in this app, as the App Store's
// record on the phone has it. The page asks it where nobody is signed in, so
// that a subscriber who installs the app again is never offered to subscribe
// again.
//
// It only asks. AppStore.sync() is left out on purpose: it asks for the
// Apple account's password. Nothing is bought, restored or finished here:
// that is RevenueCat's, which would also move the subscription to whoever is
// on the phone. Only a transaction the App Store signed counts, and only a
// subscription. currentEntitlements leaves out one that has ended or was
// refunded, and keeps one in its grace period.
//
// A "no" can be the phone not having heard from the App Store yet, on a new
// install above all. The page takes it as nothing known.
//
// `manage` shows Apple's own page of the subscriptions over the app. It is
// the only page where a subscription bought in TestFlight can be seen.
//
// An app's own plugin is not on Capacitor's package list, so
// ViewController.capacitorDidLoad() registers this one.
@objc(PhoneSubscriptionsPlugin)
public class PhoneSubscriptionsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PhoneSubscriptionsPlugin"
    public let jsName = "PhoneSubscriptions"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manage", returnType: CAPPluginReturnPromise)
    ]

    @objc func read(_ call: CAPPluginCall) {
        Task {
            var subscribed = false
            for await result in StoreKit.Transaction.currentEntitlements {
                guard case .verified(let transaction) = result else { continue }
                if transaction.productType == .autoRenewable { subscribed = true }
            }
            call.resolve(["subscribed": subscribed])
        }
    }

    @objc func manage(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let scene = self.bridge?.viewController?.view.window?.windowScene else {
                call.reject("No window to show the subscriptions in")
                return
            }
            do {
                try await AppStore.showManageSubscriptions(in: scene)
                call.resolve()
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }
}

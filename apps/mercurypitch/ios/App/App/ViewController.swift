import Capacitor
import UIKit

// The app's bridge, with the plugins that live in this app rather than in an
// npm package: Capacitor finds a package's plugins by itself and is told
// about these here, before the page loads. SceneDelegate and Main.storyboard
// both make this one.
class ViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(LyricsWindowPlugin())
        bridge?.registerPluginInstance(AudioOutputPlugin())
        bridge?.registerPluginInstance(PhoneSubscriptionsPlugin())
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        stayClearOfWindowControls()
    }

    // An iPad opens this iPhone app in a window, whose close, minimize and
    // resize controls lie over the top left corner since iPadOS 26. That is
    // where every pushed screen has Back. UIKit knows how far down they
    // reach; the web view is told as it is told of a notch, through
    // env(safe-area-inset-top). Read off the window, because the inset set
    // here is not in the window's own, so it never adds up. The model says
    // iPad there, where the idiom of an iPhone app says phone. An iPhone has
    // no such controls, and nothing is read or moved on one.
    private func stayClearOfWindowControls() {
        guard #available(iOS 26.0, *), UIDevice.current.model.hasPrefix("iPad"), let window = view.window else { return }
        let below = max(0, window.edgeInsets(for: .safeArea(cornerAdaptation: .vertical)).top - window.safeAreaInsets.top)
        if additionalSafeAreaInsets.top != below {
            additionalSafeAreaInsets.top = below
        }
    }
}

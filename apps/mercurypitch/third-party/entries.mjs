// ============================================================
// Third-party notices: the entries no package file can supply
// ============================================================
//
// scripts/third-party-notices.mjs builds dist/third-party-notices.json from
// the modules the native bundle actually contains: each npm package found
// there brings its own LICENSE and NOTICE files. This file holds the rest,
// by hand, because nothing in node_modules describes them:
//
//   ENTRIES          what ships without being an npm module in the bundle:
//                    the iOS and Android code under the web view, the music
//                    fonts VexFlow embeds, the models, ONNX Runtime's wasm.
//                    A `when` keeps an entry to the builds that carry it.
//   NPM_TEXTS        texts for the npm packages that ship without a licence
//                    file of their own.
//   NATIVE_PACKAGES  npm packages whose native code ships even where their
//                    JavaScript is not in the bundle (the Capacitor plugins).
//   EXCLUDED         what a manifest names but the build leaves out, and why.
//   SONG_LICENSES,   the example songs' licences, and what was changed in
//   SONG_CHANGES     each song.
//   APP_NOTICE       the app's own notice, which Licenses and credits
//                    opens on, and the license text it opens.
//
// Every text was read from the project's own repository or registry at the
// version pinned here, on the date in `from`. Nothing was downloaded as an
// archive. Where a manifest gives a range rather than a pin (GoogleSignIn,
// Alamofire and what GoogleSignIn pulls in), the text is the one at the
// range's lower bound, and CI's native checks (W10 P5) compare the resolved
// versions. scripts/third-party-entries.test.mjs holds the manifests to this
// file: a native dependency without an entry fails it.

/** The date every text and statement below was read. */
const READ = '2026-12-11'

/**
 * The groups, in the order the screen lists them. Labels live in the UI.
 *
 * @typedef {'libraries' | 'phone-frameworks' | 'fonts' | 'models' | 'songs' | 'other-software'} Group
 */
export const GROUPS = /** @type {const} */ ([
  'libraries',
  'phone-frameworks',
  'fonts',
  'models',
  'songs',
  'other-software',
])

/**
 * @typedef {object} Entry
 * @property {string} id                  stable, unique
 * @property {Group} group
 * @property {string} name
 * @property {string} [version]
 * @property {string} [by]                the maker, when the texts do not say
 * @property {string} license             an SPDX id, or LicenseRef-* with licenseName
 * @property {string} [licenseName]       for a licence SPDX has no id for
 * @property {boolean} [openSource]       false for proprietary software
 * @property {string} [url]               the project's page
 * @property {string} [source]            where its source is (MPL-2.0 needs one)
 * @property {string} [terms]             a proprietary licence's terms page
 * @property {string[]} [texts]           paths relative to apps/mercurypitch
 * @property {'ios' | 'android'} [platform]
 * @property {{ module?: string[], file?: string[] }} [when]
 *   kept only if the bundle holds one of these modules (paths relative to
 *   the repository root, or package subpaths under node_modules) or ships
 *   one of these files (paths relative to the bundle root)
 * @property {{ spm?: string[], maven?: string[] }} [match]
 *   the Swift package URLs (host and path) and Maven coordinates
 *   (group:artifact, `*` for any artifact, `group.*` for any subgroup) this
 *   entry answers for
 * @property {{ url: string, read: string }[]} from  where the text was read
 * @property {string} [note]              for maintainers; never shown
 */

const APACHE = 'third-party/texts/apache-2.0.txt'
const ORT_LICENSE = '../../public/models/basic-pitch/ONNX-RUNTIME-LICENSE'
const ORT_NOTICES =
  '../../public/models/basic-pitch/ONNX-RUNTIME-THIRD-PARTY-NOTICES.txt'
const ANDROID_SDK_TERMS = 'https://developer.android.com/studio/terms.html'

/** @param {string} url */
const read = (url) => ({ url, read: READ })

/** @type {Entry[]} */
export const ENTRIES = [
  // ---------------------------------------------------------------- iOS
  {
    id: 'ios:capacitor',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'Capacitor for iOS',
    version: '8.5.3',
    license: 'MIT',
    url: 'https://github.com/ionic-team/capacitor-swift-pm',
    texts: ['third-party/texts/capacitor-swift-pm-8.5.3.txt'],
    match: { spm: ['github.com/ionic-team/capacitor-swift-pm'] },
    from: [
      read(
        'https://raw.githubusercontent.com/ionic-team/capacitor-swift-pm/8.5.3/LICENSE.md',
      ),
    ],
  },
  {
    id: 'ios:google-sign-in',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'Google Sign-In for iOS',
    version: '9.0.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/GoogleSignIn-iOS',
    texts: [APACHE],
    match: { spm: ['github.com/google/GoogleSignIn-iOS'] },
    from: [
      read(
        'https://raw.githubusercontent.com/google/GoogleSignIn-iOS/9.0.0/LICENSE',
      ),
    ],
    note: 'Pulled in by @capgo/capacitor-social-login (upToNextMajor 9.0.0). Identical to the canonical Apache 2.0 text.',
  },
  {
    id: 'ios:appauth',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'AppAuth for iOS',
    version: '2.0.0',
    license: 'Apache-2.0',
    url: 'https://github.com/openid/AppAuth-iOS',
    texts: [APACHE],
    match: { spm: ['github.com/openid/AppAuth-iOS'] },
    from: [
      read(
        'https://raw.githubusercontent.com/openid/AppAuth-iOS/2.0.0/LICENSE',
      ),
    ],
    note: 'GoogleSignIn-iOS 9.0.0 asks for from: 2.0.0.',
  },
  {
    id: 'ios:gtm-app-auth',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'GTMAppAuth',
    version: '5.0.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/GTMAppAuth',
    texts: [APACHE],
    match: { spm: ['github.com/google/GTMAppAuth'] },
    from: [
      read('https://raw.githubusercontent.com/google/GTMAppAuth/5.0.0/LICENSE'),
    ],
    note: 'GoogleSignIn-iOS 9.0.0 asks for from: 5.0.0.',
  },
  {
    id: 'ios:gtm-session-fetcher',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'GTM Session Fetcher',
    version: '3.3.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/gtm-session-fetcher',
    texts: [APACHE],
    match: { spm: ['github.com/google/gtm-session-fetcher'] },
    from: [
      read(
        'https://raw.githubusercontent.com/google/gtm-session-fetcher/v3.3.0/LICENSE',
      ),
    ],
    note: 'GoogleSignIn-iOS 9.0.0 asks for from: 3.3.0.',
  },
  {
    id: 'ios:app-check',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'App Check Core',
    version: '11.0.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/app-check',
    texts: [APACHE],
    match: { spm: ['github.com/google/app-check'] },
    from: [
      read('https://raw.githubusercontent.com/google/app-check/11.0.0/LICENSE'),
    ],
    note: 'GoogleSignIn-iOS 9.0.0 asks for from: 11.0.0.',
  },
  {
    id: 'ios:google-utilities',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'GoogleUtilities',
    version: '8.0.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/GoogleUtilities',
    texts: ['third-party/texts/google-utilities-8.0.0.txt'],
    match: { spm: ['github.com/google/GoogleUtilities'] },
    from: [
      read(
        'https://raw.githubusercontent.com/google/GoogleUtilities/8.0.0/LICENSE',
      ),
    ],
    note: 'GoogleSignIn-iOS and App Check ask for 8.0.0 up to 9.0.0.',
  },
  {
    id: 'ios:promises',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'Promises',
    version: '2.4.0',
    license: 'Apache-2.0',
    url: 'https://github.com/google/promises',
    texts: [APACHE],
    match: { spm: ['github.com/google/promises'] },
    from: [
      read('https://raw.githubusercontent.com/google/promises/2.4.0/LICENSE'),
    ],
    note: 'App Check 11.0.0 asks for 2.4.0 up to 3.0.0.',
  },
  {
    id: 'ios:alamofire',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'Alamofire',
    version: '5.11.2',
    license: 'MIT',
    url: 'https://github.com/Alamofire/Alamofire',
    texts: ['third-party/texts/alamofire-5.11.2.txt'],
    match: { spm: ['github.com/Alamofire/Alamofire'] },
    from: [
      read(
        'https://raw.githubusercontent.com/Alamofire/Alamofire/5.11.2/LICENSE',
      ),
    ],
  },
  {
    id: 'ios:revenuecat-hybrid-common',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'RevenueCat PurchasesHybridCommon',
    version: '18.29.0',
    license: 'MIT',
    url: 'https://github.com/RevenueCat/purchases-hybrid-common',
    texts: ['third-party/texts/revenuecat-purchases-hybrid-common-18.29.0.txt'],
    match: { spm: ['github.com/RevenueCat/purchases-hybrid-common'] },
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-hybrid-common/18.29.0/LICENSE',
      ),
    ],
  },
  {
    id: 'ios:revenuecat-purchases',
    group: 'phone-frameworks',
    platform: 'ios',
    name: 'RevenueCat Purchases for iOS',
    version: '5.83.0',
    license: 'MIT',
    url: 'https://github.com/RevenueCat/purchases-ios',
    texts: ['third-party/texts/revenuecat-purchases-ios-5.83.0.txt'],
    match: { spm: ['github.com/RevenueCat/purchases-ios-spm'] },
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-ios-spm/5.83.0/LICENSE',
      ),
    ],
    note: 'PurchasesHybridCommon 18.29.0 pins purchases-ios-spm exact: 5.83.0.',
  },

  // ------------------------------------------------------------ Android
  {
    id: 'android:cordova',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'Apache Cordova Android',
    version: '14.0.1',
    license: 'Apache-2.0',
    url: 'https://github.com/apache/cordova-android',
    texts: [
      'third-party/texts/cordova-android-14.0.1-license.txt',
      'third-party/texts/cordova-android-14.0.1-notice.txt',
    ],
    match: { maven: ['org.apache.cordova:framework'] },
    from: [
      read(
        'https://raw.githubusercontent.com/apache/cordova-android/14.0.1/LICENSE',
      ),
      read(
        'https://raw.githubusercontent.com/apache/cordova-android/14.0.1/NOTICE',
      ),
    ],
    note: 'cordovaAndroidVersion in android/variables.gradle.',
  },
  {
    id: 'android:androidx',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'AndroidX libraries',
    license: 'Apache-2.0',
    url: 'https://developer.android.com/jetpack/androidx',
    texts: [APACHE],
    match: { maven: ['androidx.*'] },
    from: [
      read(
        'https://dl.google.com/android/maven2/androidx/appcompat/appcompat/1.7.1/appcompat-1.7.1.pom',
      ),
      read('https://www.apache.org/licenses/LICENSE-2.0.txt'),
    ],
    note: 'Each AndroidX POM declares The Apache Software License, Version 2.0 (appcompat 1.7.1 read). P5 lists the resolved set.',
  },
  {
    id: 'android:kotlin',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'Kotlin standard library',
    version: '2.2.20',
    license: 'Apache-2.0',
    url: 'https://github.com/JetBrains/kotlin',
    texts: [APACHE],
    match: { maven: ['org.jetbrains.kotlin:*'] },
    from: [
      read(
        'https://raw.githubusercontent.com/JetBrains/kotlin/v2.2.20/license/LICENSE.txt',
      ),
    ],
  },
  {
    id: 'android:okhttp',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'OkHttp',
    version: '4.12.0',
    license: 'Apache-2.0',
    url: 'https://github.com/square/okhttp',
    texts: [APACHE],
    match: { maven: ['com.squareup.okhttp3:okhttp'] },
    from: [
      read(
        'https://raw.githubusercontent.com/square/okhttp/parent-4.12.0/LICENSE.txt',
      ),
    ],
  },
  {
    id: 'android:jwtdecode',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'JWTDecode.Android',
    version: '2.0.2',
    license: 'MIT',
    url: 'https://github.com/auth0/JWTDecode.Android',
    texts: ['third-party/texts/jwtdecode-android-2.0.2.txt'],
    match: { maven: ['com.auth0.android:jwtdecode'] },
    from: [
      read(
        'https://raw.githubusercontent.com/auth0/JWTDecode.Android/2.0.2/LICENSE',
      ),
    ],
  },
  {
    id: 'android:browser-helper',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'Android Browser Helper',
    version: '2.5.0',
    license: 'Apache-2.0',
    url: 'https://github.com/GoogleChrome/android-browser-helper',
    texts: ['third-party/texts/android-browser-helper-2.5.0.txt'],
    match: { maven: ['com.google.androidbrowserhelper:androidbrowserhelper'] },
    from: [
      read(
        'https://raw.githubusercontent.com/GoogleChrome/android-browser-helper/android-browser-helper-2.5.0/LICENSE',
      ),
    ],
  },
  {
    id: 'android:revenuecat-hybrid-common',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'RevenueCat PurchasesHybridCommon',
    version: '18.29.0',
    license: 'MIT',
    url: 'https://github.com/RevenueCat/purchases-hybrid-common',
    texts: ['third-party/texts/revenuecat-purchases-hybrid-common-18.29.0.txt'],
    match: {
      maven: [
        'com.revenuecat.purchases:purchases-hybrid-common',
        'com.revenuecat.purchases:purchases-hybrid-common-ui',
      ],
    },
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-hybrid-common/18.29.0/LICENSE',
      ),
    ],
  },
  {
    id: 'android:revenuecat-purchases',
    group: 'phone-frameworks',
    platform: 'android',
    name: 'RevenueCat Purchases for Android',
    version: '10.16.0',
    license: 'MIT',
    url: 'https://github.com/RevenueCat/purchases-android',
    texts: ['third-party/texts/revenuecat-purchases-android-10.16.0.txt'],
    match: {
      maven: [
        'com.revenuecat.purchases:purchases',
        'com.revenuecat.purchases:purchases-ui',
        'com.revenuecat.purchases:purchases-store-amazon',
      ],
    },
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-android/10.16.0/LICENSE',
      ),
      read(
        'https://repo1.maven.org/maven2/com/revenuecat/purchases/purchases-hybrid-common/18.29.0/purchases-hybrid-common-18.29.0.pom',
      ),
    ],
    note: 'PurchasesHybridCommon 18.29.0 depends on purchases and purchases-store-amazon 10.16.0 (compile scope).',
  },

  // ------------------------------------------- Proprietary, not open source
  {
    id: 'android:google-play-services',
    group: 'other-software',
    platform: 'android',
    name: 'Google Play services',
    license: 'LicenseRef-Android-SDK-License',
    licenseName: 'Android Software Development Kit License',
    openSource: false,
    terms: ANDROID_SDK_TERMS,
    match: { maven: ['com.google.android.gms:*'] },
    from: [
      read(
        'https://dl.google.com/android/maven2/com/google/android/gms/play-services-auth/21.4.0/play-services-auth-21.4.0.pom',
      ),
    ],
    note: 'Sign-in (play-services-auth 21.4.0), and through RevenueCat play-services-auth-blockstore and play-services-ads-identifier.',
  },
  {
    id: 'android:google-identity',
    group: 'other-software',
    platform: 'android',
    name: 'Sign in with Google for Android',
    version: '1.1.1',
    license: 'LicenseRef-Android-SDK-License',
    licenseName: 'Android Software Development Kit License',
    openSource: false,
    terms: ANDROID_SDK_TERMS,
    match: {
      maven: ['com.google.android.libraries.identity.googleid:googleid'],
    },
    from: [
      read(
        'https://dl.google.com/android/maven2/com/google/android/libraries/identity/googleid/googleid/1.1.1/googleid-1.1.1.pom',
      ),
    ],
  },
  {
    id: 'android:play-billing',
    group: 'other-software',
    platform: 'android',
    name: 'Google Play Billing Library',
    version: '8.3.0',
    license: 'LicenseRef-Android-SDK-License',
    licenseName: 'Android Software Development Kit License',
    openSource: false,
    terms: ANDROID_SDK_TERMS,
    match: { maven: ['com.android.billingclient:*'] },
    from: [
      read(
        'https://dl.google.com/android/maven2/com/android/billingclient/billing/8.3.0/billing-8.3.0.pom',
      ),
    ],
    note: 'Through RevenueCat purchases 10.16.0.',
  },
  {
    id: 'android:amazon-appstore-sdk',
    group: 'other-software',
    platform: 'android',
    name: 'Amazon Appstore SDK',
    version: '3.0.5',
    license: 'LicenseRef-Amazon-Program-Materials-License',
    licenseName: 'Program Materials License',
    openSource: false,
    terms: 'https://developer.amazon.com/support/legal/pml',
    match: { maven: ['com.amazon.device:amazon-appstore-sdk'] },
    from: [
      read(
        'https://repo1.maven.org/maven2/com/amazon/device/amazon-appstore-sdk/3.0.5/amazon-appstore-sdk-3.0.5.pom',
      ),
    ],
    note: 'Through RevenueCat purchases-store-amazon 10.16.0 (runtime scope). P5 confirms whether the release classpath keeps it.',
  },

  // ------------------------------------------------- Fonts inside VexFlow
  // vexflow's default entry imports six music fonts as data URLs
  // (build/esm/src/fonts/*.js); the package carries only VexFlow's own MIT
  // text. These are the fonts' own, from the fonts repository.
  ...[
    ['academico', 'Academico'],
    ['bravura', 'Bravura'],
    ['petaluma', 'Petaluma'],
    ['petalumascript', 'Petaluma Script'],
  ].map(([file, name]) => ({
    id: `font:${file}`,
    group: /** @type {Group} */ ('fonts'),
    name,
    license: 'OFL-1.1',
    url: 'https://github.com/vexflow/vexflow-fonts',
    texts: [`third-party/texts/vexflow-fonts-${file}.txt`],
    when: { module: [`vexflow/build/esm/src/fonts/${file}.js`] },
    from: [
      read(
        `https://raw.githubusercontent.com/vexflow/vexflow-fonts/b2bc3a6070225e4d395966b36de76c36a9429b1c/${file}/LICENSE.txt`,
      ),
    ],
  })),
  {
    id: 'font:gonville',
    group: 'fonts',
    name: 'Gonville',
    license: 'LicenseRef-Gonville',
    licenseName: 'Copyright disclaimed',
    url: 'https://github.com/vexflow/vexflow-fonts',
    texts: ['third-party/texts/vexflow-fonts-gonville.txt'],
    when: { module: ['vexflow/build/esm/src/fonts/gonville.js'] },
    from: [
      read(
        'https://raw.githubusercontent.com/vexflow/vexflow-fonts/b2bc3a6070225e4d395966b36de76c36a9429b1c/gonville/LICENCE.txt',
      ),
    ],
  },

  // -------------------------------------------------------------- Models
  {
    id: 'model:swiftf0',
    group: 'models',
    name: 'SwiftF0 pitch model',
    license: 'MIT',
    url: 'https://github.com/lars76/swift-f0',
    texts: ['../../public/models/SWIFTF0-LICENSE'],
    when: { file: ['models/swiftf0.onnx'] },
    from: [
      read(
        'https://raw.githubusercontent.com/lars76/swift-f0/64700fce8ef39c2970814bf427ac1d75a2f20d72/LICENSE',
      ),
    ],
    note: 'public/models/swiftf0.onnx is swift_f0/model.onnx at that commit (git blob ba94e420755f).',
  },
  {
    id: 'model:whisper-tiny',
    group: 'models',
    name: 'Whisper tiny (ONNX)',
    license: 'Apache-2.0',
    url: 'https://huggingface.co/Xenova/whisper-tiny',
    texts: [APACHE],
    when: {
      module: [
        'src/workers/whisper-worker.ts',
        'src/workers/voice-stt-worker.ts',
      ],
    },
    from: [
      read('https://huggingface.co/Xenova/whisper-tiny/raw/main/README.md'),
    ],
    note: 'Not in the app: fetched from the Hugging Face Hub on first use. The card reads license: apache-2.0, base_model: openai/whisper-tiny (revision 5332fcc35e32).',
  },
  {
    id: 'model:moonshine-tiny',
    group: 'models',
    name: 'Moonshine tiny (ONNX)',
    license: 'MIT',
    url: 'https://huggingface.co/onnx-community/moonshine-tiny-ONNX',
    texts: ['third-party/texts/moonshine-mit.txt'],
    when: {
      module: ['src/features/voice-control/useVoiceControlController.ts'],
    },
    from: [
      read(
        'https://huggingface.co/onnx-community/moonshine-tiny-ONNX/raw/main/README.md',
      ),
      read(
        'https://raw.githubusercontent.com/usefulsensors/moonshine/main/LICENSE',
      ),
    ],
    note: 'Not in the app: fetched from the Hugging Face Hub on use. The card reads license: mit (revision a6da1241cd30); the text is SECTION 1 of the Moonshine repository license, which names the English tiny model as MIT.',
  },
  {
    id: 'model:uvr-mdx-net-inst-hq-3',
    group: 'models',
    name: 'UVR-MDX-NET Inst HQ 3',
    by: 'Ultimate Vocal Remover (UVR) and its developers',
    license: 'MIT',
    url: 'https://github.com/Anjok07/ultimatevocalremovergui',
    texts: ['third-party/texts/uvr-license-statement.txt'],
    when: { module: ['src/lib/uvr-processing-pipeline.ts'] },
    from: [
      read(
        'https://raw.githubusercontent.com/Anjok07/ultimatevocalremovergui/a5f88453bfb2b38b05a965bcf67727243e0cbf19/README.md',
      ),
    ],
    note: 'Fetched at run time from the project R2 bucket (src/lib/defaults.ts UVR_MODEL_PATH). The README links a LICENSE file that is not in the repository (404 at that commit), so the text is its license statement.',
  },

  // ------------------------------------------------------- Not npm modules
  {
    id: 'lib:onnxruntime-wasm',
    group: 'libraries',
    name: 'ONNX Runtime Web (WebAssembly)',
    version: '1.26.0',
    license: 'MIT',
    url: 'https://github.com/microsoft/onnxruntime',
    texts: [ORT_LICENSE, ORT_NOTICES],
    when: { file: ['ort/ort-wasm-simd-threaded.wasm'] },
    from: [
      read(
        'https://raw.githubusercontent.com/microsoft/onnxruntime/v1.26.0/LICENSE',
      ),
    ],
    note: 'scripts/sync-ort-assets.mjs copies the wasm out of onnxruntime-web; ThirdPartyNotices.txt is v1.26.0, already in the repository.',
  },
]

/**
 * Texts for the npm packages that ship without a licence file.
 *
 * @type {Record<string, { license: string, texts: string[], from: { url: string, read: string }[], note?: string }>}
 */
export const NPM_TEXTS = {
  'onnxruntime-common': {
    license: 'MIT',
    texts: [ORT_LICENSE],
    from: [
      read(
        'https://raw.githubusercontent.com/microsoft/onnxruntime/v1.26.0/LICENSE',
      ),
    ],
    note: '1.26.0 and the 1.31.0 dev build @huggingface/transformers pins.',
  },
  'onnxruntime-web': {
    license: 'MIT',
    texts: [ORT_LICENSE],
    from: [
      read(
        'https://raw.githubusercontent.com/microsoft/onnxruntime/v1.26.0/LICENSE',
      ),
    ],
    note: '1.26.0 and the 1.31.0 dev build @huggingface/transformers pins.',
  },
  '@revenuecat/purchases-capacitor-ui': {
    license: 'MIT',
    texts: ['third-party/texts/revenuecat-purchases-capacitor-13.4.0.txt'],
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-capacitor/13.4.0/LICENSE',
      ),
    ],
  },
  '@revenuecat/purchases-typescript-internal-esm': {
    license: 'MIT',
    texts: ['third-party/texts/revenuecat-purchases-hybrid-common-18.29.0.txt'],
    from: [
      read(
        'https://raw.githubusercontent.com/RevenueCat/purchases-hybrid-common/18.29.0/LICENSE',
      ),
    ],
  },
  'signalsmith-stretch': {
    license: 'MIT',
    texts: ['third-party/texts/signalsmith-stretch.txt'],
    from: [
      read(
        'https://raw.githubusercontent.com/Signalsmith-Audio/signalsmith-stretch/88061fd4eda5/LICENSE.txt',
      ),
    ],
    note: 'Same text as docs/THIRD-PARTY-NOTICES.md.',
  },
  'guid-typescript': {
    license: 'ISC',
    texts: ['third-party/texts/guid-typescript-isc.txt'],
    from: [
      read(
        'https://raw.githubusercontent.com/spdx/license-list-data/main/text/ISC.txt',
      ),
    ],
    note: 'package.json says ISC. No license file in the package, and none in its repository (moved to snico-dev/guid-typescript, no LICENSE on master). The ISC text, without a copyright line it never supplied.',
  },
}

/**
 * npm packages whose native code ships in the app, listed whether or not
 * their JavaScript is in the bundle. The test reads the iOS and Android
 * manifests and fails on a plugin missing here.
 *
 * @type {{ package: string, group?: Group, platform?: 'ios' | 'android', match?: { maven?: string[] } }[]}
 */
export const NATIVE_PACKAGES = [
  {
    package: '@capacitor/android',
    group: 'phone-frameworks',
    platform: 'android',
    match: { maven: ['com.capacitorjs:core'] },
  },
  { package: '@capacitor-community/keep-awake' },
  { package: '@capacitor/app' },
  { package: '@capacitor/device' },
  { package: '@capacitor/haptics' },
  { package: '@capacitor/keyboard' },
  { package: '@capacitor/local-notifications' },
  { package: '@capacitor/preferences' },
  { package: '@capacitor/screen-orientation' },
  { package: '@capacitor/share' },
  { package: '@capacitor/status-bar' },
  { package: '@capgo/capacitor-media-session' },
  { package: '@capgo/capacitor-social-login' },
  { package: '@revenuecat/purchases-capacitor' },
  { package: '@revenuecat/purchases-capacitor-ui' },
  { package: 'capacitor-native-settings' },
]

/**
 * The licences the Karaoke examples manifest may name, as the manifest
 * spells them, with the SPDX id and the text the list carries.
 *
 * @type {Record<string, { spdx: string, text: string }>}
 */
export const SONG_LICENSES = {
  'CC BY 4.0': {
    spdx: 'CC-BY-4.0',
    text: 'third-party/texts/cc-by-4.0.txt',
  },
}

/**
 * What was changed in each example song, by its slug in the Karaoke
 * examples manifest. CC BY 4.0 section 3(a)(1)(B) asks that a change be
 * indicated; the song's screen says it under the credit. Each was split
 * into its two stems in the app and encoded as AAC; the Josephine stems
 * were also mixed down to mono (they are 48 kHz mono, the others 44.1 kHz
 * stereo). assert-bundle fails a CC BY song without a note.
 *
 * @type {Record<string, string>}
 */
export const SONG_CHANGES = {
  'karaoke-night': 'Split into a vocal and a backing track and encoded as AAC.',
  josephine:
    'Split into a vocal and a backing track, mixed down to mono and encoded as AAC.',
  'nothing-in-the-dark':
    'Split into a vocal and a backing track and encoded as AAC.',
}

/**
 * What a manifest names but the build leaves out.
 *
 * @type {{ id: string, match: { spm?: string[], maven?: string[] }, reason: string }[]}
 */
export const EXCLUDED = [
  {
    id: 'facebook',
    match: {
      spm: ['github.com/facebook/facebook-ios-sdk'],
      maven: ['com.facebook.android:*'],
    },
    reason:
      "capacitor.config.ts sets SocialLogin.providers.facebook to false, and the plugin's capacitor:sync:before hook then leaves the Facebook SDK out of both builds.",
  },
]

/**
 * The app's own notice, at the top of Licenses and credits: the app's name,
 * who holds its copyright and from which year, its license, and its
 * source's address. The address is written with no scheme, as words the
 * screen shows and never links. `text` is the license's full text, a path
 * relative to apps/mercurypitch as the entries' texts are; the build stores
 * it with the others and names it by its id. The commit the source line
 * ends with is the build's own (__COMMIT_SHA__, src/lib/defaults.ts), so it
 * is not here. assert-bundle holds the built notice to every part, and to
 * version 3 or later, which is what the screen's GNU short notice says.
 */
export const APP_NOTICE = {
  name: 'Mercury Pitch',
  holder: 'Irchiinnuss',
  years: '2026',
  license: 'AGPL-3.0-or-later',
  source: 'github.com/mercurypitch/mercurypitch',
  text: '../../LICENSE',
}

/**
 * A Swift package URL as `host/owner/repo`, lower case, so that the
 * manifests' `https://...git` and an entry's pattern compare equal.
 *
 * @param {string} url
 */
export function spmKey(url) {
  return url
    .trim()
    .replace(/^[a-z+]+:\/\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '')
    .toLowerCase()
}

/**
 * Whether one of `patterns` (an entry's `match.spm`) names this package.
 *
 * @param {string[] | undefined} patterns
 * @param {string} url
 */
export function matchesSpm(patterns, url) {
  const key = spmKey(url)
  return (patterns ?? []).some((pattern) => spmKey(pattern) === key)
}

/**
 * Whether one of `patterns` (an entry's `match.maven`) names this
 * `group:artifact`. `group:*` takes any artifact of that group; `group.*`
 * takes the group and every group under it.
 *
 * @param {string[] | undefined} patterns
 * @param {string} coordinate
 */
export function matchesMaven(patterns, coordinate) {
  const [group, artifact] = coordinate.split(':')
  return (patterns ?? []).some((pattern) => {
    if (pattern.endsWith('.*')) {
      const prefix = pattern.slice(0, -2)
      return group === prefix || group.startsWith(`${prefix}.`)
    }
    const [patternGroup, patternArtifact] = pattern.split(':')
    return (
      patternGroup === group &&
      (patternArtifact === '*' || patternArtifact === artifact)
    )
  })
}

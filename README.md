# MapHero Live Tracking for React Native

Reports a user's location to MapHero in the foreground and in the background, on Android and iOS. The
package asks for permission, keeps locations while offline, and uploads them itself. Your app calls
`configure`, `startTracking` and `stopTracking`.

| Platform | Package |
| --- | --- |
| Android | [`io.maphero:live-tracking`](https://github.com/idealprojects/maphero-live-tracking-android) |
| iOS | [`MapHeroLiveTracking`](https://github.com/idealprojects/maphero-live-tracking-ios) |
| Flutter | [`maphero_live_tracking`](https://github.com/idealprojects/maphero-live-tracking-flutter) |
| **React Native** | `@mapngin/maphero-live-tracking` (this one) |

> Full documentation, the REST API and webhooks: [maphero.io/docs/live-tracking](https://maphero.io/docs/live-tracking).

## Installation

```bash
npm install @mapngin/maphero-live-tracking
cd ios && pod install
```

Requires React Native 0.74, Android 6.0 (API 23) and the iOS version your React Native requires. It is a
TurboModule, and works with both the New Architecture and the old one.

**Expo:** the package contains native code, so it needs a
[development build](https://docs.expo.dev/develop/development-builds/introduction/), not Expo Go. Put the
iOS keys below in `ios.infoPlist` in `app.json`, and the Android permission in `android.permissions`.

## App setup

### iOS

Add this to `ios/YourApp/Info.plist`. iOS shows the texts to the user, so say why you need the location:

```xml
<key>UIBackgroundModes</key>
<array>
  <string>location</string>
</array>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Your location is shared with your dispatcher during your shift.</string>
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Your location is shared with your dispatcher during your shift, including while the app is closed.</string>
```

Without the background mode, starting fails with `invalidConfiguration`.

### Android

Nothing is required. The package adds its permissions, its foreground service and its notification.

"Allow all the time" is optional. Tracking started while the app is open continues in the background
without it. It is needed only to resume by itself after the phone restarts, and makes resuming after the
system ends the app dependable. Google Play reviews every app that declares it, so the package does not.
To use it, add this to `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
```

You also have to declare the location foreground service in the Play Console.

## Usage

```ts
import {
  LiveTrackingError,
  MapHeroLiveTracking,
} from '@mapngin/maphero-live-tracking';

async function startShift(userId: string) {
  try {
    // 1. Say who is being tracked. This does not start tracking.
    await MapHeroLiveTracking.configure({
      publishableKey: 'mh_pk_…',
      userId,
      timeIntervalSeconds: 30,
    });

    // 2. Ask for permission, after explaining why.
    const permission = await MapHeroLiveTracking.requestPermissions({
      includeBackground: true,
    });
    if (permission !== 'foreground' && permission !== 'background') return;

    // 3. Start.
    await MapHeroLiveTracking.startTracking();
  } catch (error) {
    if (error instanceof LiveTrackingError) {
      console.warn('Could not start:', error.code);
    }
  }
}

// 4. Stop when the shift ends, and when the user signs out.
const endShift = () => MapHeroLiveTracking.stopTracking();
```

Starting twice, or stopping twice, does nothing the second time. Also call `configure` each time the app
opens and the user is known: it never starts a session, but it lets one that is still active go on with
the right key.

### Options

```ts
await MapHeroLiveTracking.configure({
  publishableKey: 'mh_pk_…',
  userId: 'user-123',
  timeIntervalSeconds: 30,
  desiredAccuracy: 'balanced',
  distanceFilterMeters: 20,
  maxQueuedLocations: 5000,
  project: '6b2790a1b2f60710b010176a', // optional; see "Projects" below
  sessionId: 'shift-2026-12-17',
  metadata: { vehicle: 'A-42' },
  androidNotification: {
    title: 'On duty',
    text: 'Your location is shared with your dispatcher.',
    channelName: 'Location sharing',
    smallIcon: 'ic_stat_tracking', // a drawable in android/app/src/main/res
  },
});
```

### Events

```tsx
useEffect(() => {
  const subscription = MapHeroLiveTracking.addLocationListener(location => {
    console.log(location.latitude, location.longitude);
  });
  return () => subscription.remove();
}, []);
```

There are also `addStatusListener` and `addErrorListener`. Listeners are only for showing what happens:
every location is uploaded whether or not anything listens.

### Projects

A key can report to several Live Tracking projects. `project` names one by the ID the MapHero Console
shows; without it, locations go to the project the key is set to use by default. The same `userId` in two
projects is two different people.

Every location keeps the project, key and server it was recorded under. Configuring another project or a
new key never moves locations that are still waiting to be sent: they go, with the key they were recorded
under, to their own project. If MapHero refuses that key (it was revoked, say), those locations wait and
are tried again every 15 minutes, while the new key's locations are sent as usual. Changing the project
while tracking starts a new session.

### Changing the user or the interval

```ts
await MapHeroLiveTracking.updateUserId('user-456'); // queued locations stay user-123's
await MapHeroLiveTracking.updateInterval(10);
```

## What keeps running

Tracking, storing and uploading are done by the native Android and iOS SDKs. They need no JavaScript to be
running, and go on when the system has shut the JavaScript side of your app down.

| Situation | Android | iOS |
| --- | --- | --- |
| Foreground or background | Runs | Runs |
| Screen locked | Runs. In Doze, fixes and uploads may be delayed | Runs |
| App ended by the system | Resumes in the same session. Dependable with "Allow all the time" | With "Always", resumes when iOS launches the app again, which it does after a significant move: typically 500 m or more, and not more often than about every five minutes. With "While Using", when the app is next opened |
| Swiped away from recents | Runs. Some manufacturers stop it; see [dontkillmyapp.com](https://dontkillmyapp.com) | **Do not rely on it.** Tracking ends, and resumes at the latest when the app is next opened |
| **Force stop** in Android's settings | **Stops** until the app is next opened | – |
| Phone restarted | Resumes with "Allow all the time", otherwise when the app is next opened | As for an app ended by the system, once the phone has been unlocked |
| Location switched off | Pauses, and resumes by itself | Pauses, and resumes by itself |
| Permission removed | The session ends | The session ends |

The interval is the shortest time between reports, not a schedule. A shorter interval and `high`
accuracy use more battery.

On Android an ongoing notification is shown while tracking: the system requires it. Set its text with
`androidNotification`, in your users' language.

## Offline

Each location is written to a private database before anything else happens to it. Uploads go oldest
first, in batches of up to 100, with the original capture times. After a failure the SDK waits 5 seconds,
then twice as long each time up to 15 minutes, and tries at once when the network returns. A location is
deleted only when MapHero has accepted it, or has rejected it as invalid. Beyond `maxQueuedLocations` the
oldest are dropped. `getPendingLocationCount()` says how many are waiting.

Locations queued by version 1.0, which knew no projects, are sent with the key they were recorded under to
that key's default project, as 1.0 would have done.

## Errors

Every method rejects only with `LiveTrackingError`. Problems after starting arrive in
`addErrorListener`.

| Code | Meaning | What to do |
| --- | --- | --- |
| `notConfigured` | `configure` was not called | Call it first |
| `invalidPublishableKey`, `invalidUserId`, `invalidInterval` | A value is unusable | Fix it. The interval is 1 second to 24 hours |
| `invalidConfiguration` | Another value is unusable, or the iOS background mode is missing | Read the message |
| `permissionDenied` | No location permission | Request it, or send the user to Settings |
| `backgroundPermissionDenied` | iOS: started in the background without "Always" | Start while the app is open |
| `backgroundStartNotAllowed` | Android: started while the app was not visible | Start while the app is open |
| `locationServicesDisabled` | Location is off for the phone | Ask the user to switch it on |
| `authenticationFailed` | MapHero refused the key | Check the key and its app restrictions. Locations are kept |
| `networkUnavailable` | Offline | Nothing. Locations are kept |
| `apiError` | MapHero answered with an error; see `httpStatus` | Nothing. Locations are kept |
| `internalError` | Unexpected | Please report it |

## Privacy

- Nothing is recorded before `startTracking`, or after `stopTracking`. Configuring never starts tracking.
- Tell people what you collect and why, and get the consent your law requires.
- Locations are stored only in your app's private storage, are left out of backups, and are sent only
  over HTTPS to `apiBaseUrl`.
- No advertising or hardware identifier is used. Each installation has a random ID of its own.
- Logging is off by default and never contains coordinates or a full key.
- Use a publishable `mh_pk_` key. It is meant to ship in apps; restrict it to your app in the MapHero
  Console. The SDK refuses secret keys.

## Troubleshooting

- **Nothing is uploaded.** Call `setLoggingEnabled(true)` and read the device log (`adb logcat -s
  MapHeroLiveTracking`, or Console.app with the subsystem `io.maphero.livetracking`). Look at
  `getPendingLocationCount()`.
- **No permission prompt on iOS.** A usage description is missing from `Info.plist`, or the user has
  answered before.
- **Tracking stops some time after an Android app is closed.** Usually the manufacturer's battery
  manager. Ask users to exempt your app.
- **Reports come less often than the interval.** The phone is idle, has no signal, or has not moved by
  `distanceFilterMeters`.
- **A simulator reports nothing.** Give it a moving location: Features → Location → City Run on iOS, the
  extended controls on Android.
- **`'MapHeroLiveTracking' could not be found`.** Run `pod install` and build the app again; reloading does not add native code.
- **The first Android build fails with `add_subdirectory … codegen/jni … not an existing directory`.** React Native 0.80 can do this with any TurboModule. Run `./gradlew generateCodegenArtifactsFromSchema` in `android`, then build again.

## Support

Report a problem or ask a question by opening an issue at
[github.com/idealprojects/maphero-live-tracking-react-native/issues](https://github.com/idealprojects/maphero-live-tracking-react-native/issues). Include the SDK version, the
device and OS version, and what the SDK reported.

## License

[MIT](LICENSE.md)

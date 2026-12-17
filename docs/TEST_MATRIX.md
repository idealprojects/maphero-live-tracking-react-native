# Device test matrix

Tracking itself is tested in the [Android](https://github.com/idealprojects/maphero-live-tracking-android/blob/main/docs/TEST_MATRIX.md)
and [iOS](https://github.com/idealprojects/maphero-live-tracking-ios/blob/main/docs/TEST_MATRIX.md)
repositories. This is what depends on the React Native module.

## Results for 1.0.0

React Native 0.80.2, the release build of the example, against the mock server:

| # | Scenario | Android 16 emulator, New Architecture | Android 16 emulator, old architecture | iOS 26.5 simulator, New Architecture | iOS 26.5 simulator, old architecture |
| --- | --- | --- | --- | --- | --- |
| 1 | Start without permission rejects with `permissionDenied` | Pass | Pass | Pass | Not repeated |
| 2 | Permission flow returns its result to JavaScript | Pass | Pass | Pass | Not repeated |
| 3 | Location and status listeners | Pass | Pass | Pass | Pass |
| 4 | Tracking continues in the background | Pass | Pass | Pass | Pass |
| 5 | Process killed: tracking resumes in the same session without the app being opened | Pass | Pass | Pass | Pass |
| 6 | The reopened app shows the session that is still active | Pass | Pass | Pass | Pass |
| 7 | Stop | Pass | Pass | Not repeated | Pass |

The packed npm file was also installed into new apps and built for Android, on
React Native 0.74.6 (both architectures) and 0.89.1 (which has only the New Architecture).

Not tested for 1.0.0: physical devices.

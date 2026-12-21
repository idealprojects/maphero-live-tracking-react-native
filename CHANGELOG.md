# Changelog

## 1.2.0

With the Android and iOS Live Tracking SDKs 1.2.0.

- A device standing still stays in one place. Positions that wander 10 to 50 m indoors or near tall
  buildings, and the odd stray far away, no longer draw a knot of lines around one spot: the reported
  position is held until a trusted speed, or two fixes in a row, show the device has left. It keeps
  reporting at the usual interval meanwhile. On by default; `configure({ filterStationaryJitter: false })`
  reports every fix as before.
- iOS: tracking continues sooner after iOS ends the app. With "Always" access the SDK keeps a region of
  `wakeRadiusMeters` (default 150 m) around the latest location; leaving it makes iOS launch the app
  again. Before, only a significant change of place did that: typically 500 m or more. `0` turns it off.

## 1.1.0

- `configure({ project })`: report to a chosen Live Tracking project. Optional; without it the key's
  default project is used, as before.
- Each queued location keeps the project, key and server it was recorded under (native SDK 1.1.0).
  Configuring another key no longer discards locations waiting to be sent, and another project never
  moves them. Locations queued by 1.0 go to the key's default project.

## 1.0.0

First release, with the Android and iOS Live Tracking SDKs 1.0.0.

- Foreground and background tracking that does not depend on JavaScript running
- Persistent offline queue with batching, back-off and duplicate protection
- Location, status and error listeners
- New Architecture and old architecture

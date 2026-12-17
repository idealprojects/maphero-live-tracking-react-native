/** What the SDK is doing. */
export type TrackingStatus =
  /** Tracking has not been started since the app was launched. */
  | 'idle'
  /** `startTracking()` was accepted and updates are starting. */
  | 'starting'
  /** Location updates are running. */
  | 'tracking'
  /** The session is active but no location can be obtained now. Tracking resumes by itself. */
  | 'temporarilyUnavailable'
  /** `stopTracking()` ended the session. */
  | 'stopped'
  /** The session ended because of an error. Call `startTracking()` to begin again. */
  | 'error';

/** Location access, in one model for Android and iOS. */
export type PermissionStatus =
  /** The user has not been asked yet. */
  | 'notDetermined'
  /** "While using the app". Tracking started while the app is open continues in the background. */
  | 'foreground'
  /**
   * "Allow all the time" on Android, "Always" on iOS. Tracking can also continue after the system has
   * terminated the app.
   */
  | 'background'
  /** The user refused, or removed, location access. */
  | 'denied'
  /** Access is blocked by a device policy such as parental controls. iOS only. */
  | 'restricted'
  /** Location is switched off for the whole device, whatever the app's permission is. */
  | 'locationServicesDisabled';

/** How precise, and how power-hungry, location updates are. */
export type DesiredAccuracy =
  /** GPS-level accuracy. The default, and the right choice for vehicles and couriers. */
  | 'high'
  /** Roughly 100 m, with noticeably lower battery use. */
  | 'balanced'
  /** Roughly 1 to 10 km, with the lowest battery use. */
  | 'lowPower';

/** The notification Android requires while tracking is running. */
export interface AndroidNotification {
  /** The first line. Defaults to the app's name. */
  title?: string;
  /** The second line. */
  text?: string;
  /** The channel's name, as the user sees it in the system settings. */
  channelName?: string;
  /** The name of a white-on-transparent drawable or mipmap resource, such as `ic_stat_tracking`. */
  smallIcon?: string;
}

export interface LiveTrackingConfig {
  /** The `mh_pk_` key from the MapHero Console. */
  publishableKey: string;
  /** Your application's identifier for the person being tracked. */
  userId: string;
  /**
   * The requested, and minimum, time between reports: 1 second to 24 hours. The system may deliver
   * later than this.
   */
  timeIntervalSeconds: number;
  /** Defaults to `high`. */
  desiredAccuracy?: DesiredAccuracy;
  /** Minimum movement between reports, in metres. `0`, the default, reports on time alone. */
  distanceFilterMeters?: number;
  /**
   * How many locations are kept while offline, from 1 to 100,000. Beyond it the oldest are
   * discarded. Defaults to 10,000.
   */
  maxQueuedLocations?: number;
  /** Your own session identifier, instead of one generated at each start. */
  sessionId?: string;
  /**
   * Small values sent with every upload, such as a trip number. At most 20 entries; keys up to 64
   * characters, values up to 256.
   */
  metadata?: Record<string, string>;
  /** The notification Android shows while tracking. */
  androidNotification?: AndroidNotification;
  /** The MapHero API origin. Change it only for a staging or self-hosted deployment. */
  apiBaseUrl?: string;
}

/** One location reported by the device. Optional values are absent when the device has none. */
export interface TrackedLocation {
  /** Identifies this location. MapHero uses it to ignore a location it has already received. */
  id: string;
  /** Degrees, WGS 84. */
  latitude: number;
  /** Degrees, WGS 84. */
  longitude: number;
  /** When the location was captured: ISO 8601, in UTC. */
  timestamp: string;
  /** Horizontal accuracy radius in metres. */
  accuracy?: number;
  /** Metres above the WGS 84 ellipsoid. */
  altitude?: number;
  /** Metres. */
  verticalAccuracy?: number;
  /** Metres per second. */
  speed?: number;
  /** Metres per second. */
  speedAccuracy?: number;
  /** Direction of travel in degrees clockwise from true north. */
  heading?: number;
  /** Degrees. */
  headingAccuracy?: number;
  /** Whether another app, or the simulator, made this location up. */
  isMocked?: boolean;
}

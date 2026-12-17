import { NativeEventEmitter, type EmitterSubscription } from 'react-native';

import { LiveTrackingError } from './LiveTrackingError';
import Native from './NativeMapHeroLiveTracking';
import type {
  LiveTrackingConfig,
  PermissionStatus,
  TrackedLocation,
  TrackingStatus,
} from './types';

type NativeEvent =
  | { type: 'location'; location: TrackedLocation }
  | { type: 'status'; status: TrackingStatus }
  | { type: 'error'; error: unknown };

/** Call `remove()` to stop receiving events. Tracking is unaffected. */
export type Subscription = Pick<EmitterSubscription, 'remove'>;

const emitter = new NativeEventEmitter(Native);

function listen(handler: (event: NativeEvent) => void): Subscription {
  return emitter.addListener('MapHeroLiveTracking', event =>
    handler(event as NativeEvent),
  );
}

async function call<T>(native: () => Promise<T>): Promise<T> {
  try {
    return await native();
  } catch (error) {
    throw LiveTrackingError.from(error);
  }
}

/**
 * Reports this device's location to MapHero, in the foreground and in the background, for a user your
 * app identifies.
 *
 * ```ts
 * await MapHeroLiveTracking.configure({
 *   publishableKey: 'mh_pk_…',
 *   userId: 'user-123',
 *   timeIntervalSeconds: 30,
 * });
 * await MapHeroLiveTracking.requestPermissions({ includeBackground: true });
 * await MapHeroLiveTracking.startTracking();
 * ```
 *
 * The native Android and iOS SDKs do the tracking, storing and uploading. They carry on while no
 * JavaScript is running. Every method rejects only with {@link LiveTrackingError}.
 */
export const MapHeroLiveTracking = {
  /**
   * Sets, or replaces, the configuration. This never begins a new tracking session.
   *
   * If a session that your app started is still active, for example because the system terminated the
   * app, it carries on. If the key or the user ID differs from that session's, the session ends and
   * `startTracking()` must be called again.
   */
  configure(config: LiveTrackingConfig): Promise<void> {
    // Absent values are removed, because the two architectures pass `undefined` on differently.
    const given = Object.fromEntries(
      Object.entries(config).filter(([, value]) => value != null),
    );
    return call(() => Native.configure(given));
  },

  /** Starts a tracking session. Does nothing if one is already active. */
  startTracking(): Promise<void> {
    return call(() => Native.startTracking());
  },

  /**
   * Ends the session and stops collecting locations. Does nothing if tracking is not active.
   * Locations already queued are still uploaded.
   */
  stopTracking(): Promise<void> {
    return call(() => Native.stopTracking());
  },

  /** Whether a session is active, including while a location is temporarily unavailable. */
  isTracking(): Promise<boolean> {
    return call(() => Native.isTracking());
  },

  /** The current status. See `addStatusListener` for changes to it. */
  getTrackingStatus(): Promise<TrackingStatus> {
    return call(() => Native.getTrackingStatus() as Promise<TrackingStatus>);
  },

  /**
   * Switches to another user. While tracking, a new session starts for them at once. Locations already
   * captured are still uploaded under the previous user.
   */
  updateUserId(userId: string): Promise<void> {
    return call(() => Native.updateUserId(userId));
  },

  /** Changes the reporting interval, immediately if tracking is active. */
  updateInterval(timeIntervalSeconds: number): Promise<void> {
    return call(() => Native.updateInterval(timeIntervalSeconds));
  },

  /** The app's current location access. */
  getPermissionStatus(): Promise<PermissionStatus> {
    return call(
      () => Native.getPermissionStatus() as Promise<PermissionStatus>,
    );
  },

  /**
   * Asks for location access and resolves with the result.
   *
   * With `includeBackground` this also asks for "Allow all the time" on Android and "Always" on iOS.
   * Explain to the user why you need it first: iOS shows that prompt once ever.
   */
  requestPermissions({
    includeBackground = false,
  }: { includeBackground?: boolean } = {}): Promise<PermissionStatus> {
    return call(
      () =>
        Native.requestPermissions(
          includeBackground,
        ) as Promise<PermissionStatus>,
    );
  },

  /** How many captured locations are waiting to be uploaded. */
  getPendingLocationCount(): Promise<number> {
    return call(() => Native.getPendingLocationCount());
  },

  /**
   * Writes diagnostics to the device log. Off by default. Coordinates and full keys are never logged.
   */
  setLoggingEnabled(enabled: boolean): Promise<void> {
    return call(() => Native.setLoggingEnabled(enabled));
  },

  /**
   * Calls `listener` with each location as it is captured, while JavaScript is running.
   *
   * For showing in your app. The SDK uploads locations whether or not anything is listening.
   */
  addLocationListener(
    listener: (location: TrackedLocation) => void,
  ): Subscription {
    return listen(event => {
      if (event.type === 'location') listener(event.location);
    });
  },

  /** Calls `listener` when the status changes. */
  addStatusListener(listener: (status: TrackingStatus) => void): Subscription {
    return listen(event => {
      if (event.type === 'status') listener(event.status);
    });
  },

  /**
   * Calls `listener` when something goes wrong after tracking has started. A continuing failure, such
   * as being offline, is reported once and again only after it has recovered.
   */
  addErrorListener(listener: (error: LiveTrackingError) => void): Subscription {
    return listen(event => {
      if (event.type === 'error') listener(LiveTrackingError.from(event.error));
    });
  },
};

/** Every way live tracking can fail. */
export const LiveTrackingErrorCodes = [
  /** `startTracking()` or an update was called before `configure()`. */
  'notConfigured',
  /** The key is blank, malformed, or not a publishable `mh_pk_` key. */
  'invalidPublishableKey',
  /** The user ID is blank, longer than 256 characters, or contains control characters. */
  'invalidUserId',
  /** The interval is not a number between 1 second and 24 hours. */
  'invalidInterval',
  /** Another configuration value is invalid, or the app is missing a required declaration. */
  'invalidConfiguration',
  /** The app does not hold the location permission. A running session ends with this error. */
  'permissionDenied',
  /** The operation needs "Always" access. iOS only. */
  'backgroundPermissionDenied',
  /** Location is switched off for the whole device. */
  'locationServicesDisabled',
  /** Android does not allow tracking to start while the app is in the background. */
  'backgroundStartNotAllowed',
  /** MapHero refused the key. Locations stay queued. */
  'authenticationFailed',
  /** There is no connection to MapHero. Locations stay queued. */
  'networkUnavailable',
  /** MapHero answered with an error. Locations stay queued unless it rejected them as invalid. */
  'apiError',
  /** An unexpected failure inside the SDK. */
  'internalError',
] as const;

/** A stable code, safe to branch on. */
export type LiveTrackingErrorCode = (typeof LiveTrackingErrorCodes)[number];

/** The only error the SDK rejects with, and the type passed to error listeners. */
export class LiveTrackingError extends Error {
  readonly code: LiveTrackingErrorCode;
  /** The HTTP status, for `authenticationFailed` and `apiError`. */
  readonly httpStatus?: number;

  constructor(
    code: LiveTrackingErrorCode,
    message: string,
    httpStatus?: number,
  ) {
    super(message);
    this.name = 'LiveTrackingError';
    this.code = code;
    this.httpStatus = httpStatus;
  }

  /** Converts an error event, or what a native promise was rejected with. */
  static from(value: unknown): LiveTrackingError {
    const { code, message, httpStatus } = (value ?? {}) as Record<
      string,
      unknown
    >;
    return new LiveTrackingError(
      LiveTrackingErrorCodes.find(known => known === code) ?? 'internalError',
      typeof message === 'string' ? message : String(value),
      typeof httpStatus === 'number' ? httpStatus : undefined,
    );
  }
}

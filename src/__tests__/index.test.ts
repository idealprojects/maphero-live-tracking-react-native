import { DeviceEventEmitter } from 'react-native';

import {
  LiveTrackingError,
  MapHeroLiveTracking,
  type TrackedLocation,
  type TrackingStatus,
} from '..';
import Native from '../NativeMapHeroLiveTracking';

jest.mock('../NativeMapHeroLiveTracking', () => ({
  __esModule: true,
  default: Object.fromEntries(
    [
      'configure',
      'startTracking',
      'stopTracking',
      'isTracking',
      'getTrackingStatus',
      'updateUserId',
      'updateInterval',
      'getPermissionStatus',
      'requestPermissions',
      'getPendingLocationCount',
      'setLoggingEnabled',
      'addListener',
      'removeListeners',
    ].map(name => [name, jest.fn(() => Promise.resolve())]),
  ),
}));

const native = jest.mocked(Native);
// What both platforms do to deliver an event.
const emit = (event: object) =>
  DeviceEventEmitter.emit('MapHeroLiveTracking', event);

const config = {
  publishableKey: 'mh_pk_key',
  userId: 'user-1',
  timeIntervalSeconds: 30,
};

beforeEach(() => jest.clearAllMocks());

describe('configure', () => {
  it('passes the configuration on and does not start tracking', async () => {
    await MapHeroLiveTracking.configure(config);
    await MapHeroLiveTracking.configure(config);
    expect(native.configure).toHaveBeenCalledTimes(2);
    expect(native.configure).toHaveBeenCalledWith(config);
    expect(native.startTracking).not.toHaveBeenCalled();
  });

  it('keeps optional values and leaves absent ones out', async () => {
    const optional = {
      desiredAccuracy: 'lowPower' as const,
      distanceFilterMeters: 0,
      metadata: { trip: '9' },
      androidNotification: { title: 'On duty' },
    };
    await MapHeroLiveTracking.configure({
      ...config,
      ...optional,
      sessionId: undefined,
    });
    const sent = native.configure.mock.calls[0]![0];
    expect(sent).toEqual({ ...config, ...optional });
    expect(sent).not.toHaveProperty('sessionId');
  });
});

it('reaches the native SDK with every method', async () => {
  native.isTracking.mockResolvedValue(true);
  native.getTrackingStatus.mockResolvedValue('temporarilyUnavailable');
  native.getPermissionStatus.mockResolvedValue('foreground');
  native.requestPermissions.mockResolvedValue('background');
  native.getPendingLocationCount.mockResolvedValue(3);

  await MapHeroLiveTracking.startTracking();
  await MapHeroLiveTracking.stopTracking();
  await MapHeroLiveTracking.updateUserId('user-2');
  await MapHeroLiveTracking.updateInterval(60);
  await MapHeroLiveTracking.setLoggingEnabled(true);

  expect(native.startTracking).toHaveBeenCalledTimes(1);
  expect(native.stopTracking).toHaveBeenCalledTimes(1);
  expect(native.updateUserId).toHaveBeenCalledWith('user-2');
  expect(native.updateInterval).toHaveBeenCalledWith(60);
  expect(native.setLoggingEnabled).toHaveBeenCalledWith(true);
  expect(await MapHeroLiveTracking.isTracking()).toBe(true);
  expect(await MapHeroLiveTracking.getTrackingStatus()).toBe(
    'temporarilyUnavailable',
  );
  expect(await MapHeroLiveTracking.getPermissionStatus()).toBe('foreground');
  expect(await MapHeroLiveTracking.requestPermissions()).toBe('background');
  expect(native.requestPermissions).toHaveBeenLastCalledWith(false);
  await MapHeroLiveTracking.requestPermissions({ includeBackground: true });
  expect(native.requestPermissions).toHaveBeenLastCalledWith(true);
  expect(await MapHeroLiveTracking.getPendingLocationCount()).toBe(3);
});

describe('errors', () => {
  it('turns a native rejection into a typed error', async () => {
    native.startTracking.mockRejectedValueOnce(
      Object.assign(new Error('No permission'), {
        code: 'permissionDenied',
        nativeStackAndroid: [],
      }),
    );
    const error = await MapHeroLiveTracking.startTracking().catch(e => e);
    expect(error).toBeInstanceOf(LiveTrackingError);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({
      code: 'permissionDenied',
      message: 'No permission',
    });
    expect(error).not.toHaveProperty('nativeStackAndroid');
  });

  it.each([{ code: 'surprise' }, new Error('x'), 'text', undefined])(
    'calls anything unknown an internalError',
    value => {
      expect(LiveTrackingError.from(value).code).toBe('internalError');
    },
  );
});

describe('listeners', () => {
  it('routes each event to its own listeners until they are removed', () => {
    const locations: TrackedLocation[] = [];
    const statuses: TrackingStatus[] = [];
    const errors: LiveTrackingError[] = [];
    const subscriptions = [
      MapHeroLiveTracking.addLocationListener(l => locations.push(l)),
      MapHeroLiveTracking.addStatusListener(s => statuses.push(s)),
      MapHeroLiveTracking.addErrorListener(e => errors.push(e)),
    ];
    const location = {
      id: 'a',
      latitude: 31.9,
      longitude: 35.2,
      timestamp: '2026-01-31T09:05:07.123Z',
    };
    const sendAll = () => {
      emit({ type: 'location', location });
      emit({ type: 'status', status: 'tracking' });
      emit({
        type: 'error',
        error: { code: 'apiError', message: 'No', httpStatus: 500 },
      });
      emit({ type: 'something a later version adds' });
    };
    sendAll();
    subscriptions.forEach(subscription => subscription.remove());
    sendAll();

    expect(locations).toEqual([location]);
    expect(statuses).toEqual(['tracking']);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toBeInstanceOf(LiveTrackingError);
    expect(errors[0]).toMatchObject({ code: 'apiError', httpStatus: 500 });
  });
});

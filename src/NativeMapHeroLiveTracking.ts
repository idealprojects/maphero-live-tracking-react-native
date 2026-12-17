import { TurboModuleRegistry, type TurboModule } from 'react-native';
// eslint-disable-next-line @react-native/no-deep-imports -- Codegen knows this type only by this path.
import type { UnsafeObject } from 'react-native/Libraries/Types/CodegenTypes';

/** The native module. Apps use `MapHeroLiveTracking` instead. */
export interface Spec extends TurboModule {
  configure(config: UnsafeObject): Promise<void>;
  startTracking(): Promise<void>;
  stopTracking(): Promise<void>;
  isTracking(): Promise<boolean>;
  getTrackingStatus(): Promise<string>;
  updateUserId(userId: string): Promise<void>;
  updateInterval(timeIntervalSeconds: number): Promise<void>;
  getPermissionStatus(): Promise<string>;
  requestPermissions(includeBackground: boolean): Promise<string>;
  getPendingLocationCount(): Promise<number>;
  setLoggingEnabled(enabled: boolean): Promise<void>;

  // Called by NativeEventEmitter.
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MapHeroLiveTracking');

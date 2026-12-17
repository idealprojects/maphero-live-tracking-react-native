package io.maphero.livetracking.reactnative;

import android.app.Activity;
import androidx.annotation.NonNull;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReadableMap;
import io.maphero.livetracking.LiveTrackingException;
import io.maphero.livetracking.bridge.LiveTrackingBridge;
import java.util.Map;
import kotlin.Unit;

/**
 * Passes calls to the native SDK, and its events to JavaScript. Nothing is tracked or uploaded here.
 *
 * <p>The base class is generated from NativeMapHeroLiveTracking.ts and serves both architectures.
 */
public final class MapHeroLiveTrackingModule extends NativeMapHeroLiveTrackingSpec {
  public static final String NAME = "MapHeroLiveTracking";
  private static final String CLIENT = "live-tracking-rn/1.0.0";

  private final LiveTrackingBridge bridge;
  private int listeners;

  public MapHeroLiveTrackingModule(ReactApplicationContext context) {
    super(context);
    bridge = new LiveTrackingBridge(context, this::send);
  }

  @NonNull
  @Override
  public String getName() {
    return NAME;
  }

  @Override
  public void configure(ReadableMap config, Promise promise) {
    run(
        promise,
        () -> {
          bridge.configure(config.toHashMap(), CLIENT);
          return null;
        });
  }

  @Override
  public void startTracking(Promise promise) {
    run(
        promise,
        () -> {
          bridge.startTracking();
          return null;
        });
  }

  @Override
  public void stopTracking(Promise promise) {
    run(
        promise,
        () -> {
          bridge.stopTracking();
          return null;
        });
  }

  @Override
  public void isTracking(Promise promise) {
    run(promise, bridge::isTracking);
  }

  @Override
  public void getTrackingStatus(Promise promise) {
    run(promise, bridge::trackingStatus);
  }

  @Override
  public void updateUserId(String userId, Promise promise) {
    run(
        promise,
        () -> {
          bridge.updateUserId(userId);
          return null;
        });
  }

  @Override
  public void updateInterval(double timeIntervalSeconds, Promise promise) {
    run(
        promise,
        () -> {
          bridge.updateInterval(timeIntervalSeconds);
          return null;
        });
  }

  @Override
  public void getPermissionStatus(Promise promise) {
    run(promise, bridge::permissionStatus);
  }

  @Override
  public void requestPermissions(boolean includeBackground, Promise promise) {
    Activity activity = getReactApplicationContext().getCurrentActivity();
    if (activity == null) {
      promise.reject("internalError", "Permissions can only be requested while the app is open.");
      return;
    }
    bridge.requestPermissions(
        activity,
        includeBackground,
        status -> {
          promise.resolve(status);
          return Unit.INSTANCE;
        });
  }

  @Override
  public void getPendingLocationCount(Promise promise) {
    run(promise, () -> (double) bridge.pendingLocationCount());
  }

  @Override
  public void setLoggingEnabled(boolean enabled, Promise promise) {
    bridge.setLoggingEnabled(enabled);
    promise.resolve(null);
  }

  @Override
  public synchronized void addListener(String eventName) {
    if (listeners++ == 0) bridge.attach();
  }

  @Override
  public synchronized void removeListeners(double count) {
    listeners = Math.max(0, listeners - (int) count);
    if (listeners == 0) bridge.detach();
  }

  /** JavaScript is being reloaded or shut down. Tracking goes on. */
  @Override
  public void invalidate() {
    bridge.detach();
    super.invalidate();
  }

  private Unit send(Map<String, ?> event) {
    ReactApplicationContext context = getReactApplicationContext();
    if (context.hasActiveReactInstance()) {
      context.emitDeviceEvent(NAME, Arguments.makeNativeMap((Map<String, Object>) event));
    }
    return Unit.INSTANCE;
  }

  private interface Action {
    Object run() throws LiveTrackingException;
  }

  private static void run(Promise promise, Action action) {
    try {
      promise.resolve(action.run());
    } catch (LiveTrackingException error) {
      promise.reject(error.getCode().getValue(), error.getMessage());
    }
  }
}

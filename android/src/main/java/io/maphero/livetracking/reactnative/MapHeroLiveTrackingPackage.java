package io.maphero.livetracking.reactnative;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.facebook.react.BaseReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.module.model.ReactModuleInfo;
import com.facebook.react.module.model.ReactModuleInfoProvider;
import java.util.Collections;

/** Found and registered by autolinking. */
public final class MapHeroLiveTrackingPackage extends BaseReactPackage {
  @Nullable
  @Override
  public NativeModule getModule(@NonNull String name, @NonNull ReactApplicationContext context) {
    return name.equals(MapHeroLiveTrackingModule.NAME) ? new MapHeroLiveTrackingModule(context) : null;
  }

  @NonNull
  @Override
  public ReactModuleInfoProvider getReactModuleInfoProvider() {
    String name = MapHeroLiveTrackingModule.NAME;
    // Not overridable, not created eagerly, not a C++ module, and a TurboModule. The old architecture
    // ignores the last.
    return () -> Collections.singletonMap(name, new ReactModuleInfo(name, name, false, false, false, true));
  }
}

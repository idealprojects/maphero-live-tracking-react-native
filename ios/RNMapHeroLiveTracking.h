#import <React/RCTEventEmitter.h>

#ifdef RCT_NEW_ARCH_ENABLED
#import <RNMapHeroLiveTrackingSpec/RNMapHeroLiveTrackingSpec.h>

@interface RNMapHeroLiveTracking : RCTEventEmitter <NativeMapHeroLiveTrackingSpec>
#else
#import <React/RCTBridgeModule.h>

@interface RNMapHeroLiveTracking : RCTEventEmitter <RCTBridgeModule>
#endif

@end

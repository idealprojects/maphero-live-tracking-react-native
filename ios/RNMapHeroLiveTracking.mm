#import "RNMapHeroLiveTracking.h"
#import <MapHeroLiveTracking/MapHeroLiveTracking-Swift.h>

static NSString *const EventName = @"MapHeroLiveTracking";
static NSString *const Client = @"live-tracking-rn/1.0.0";

/// Passes calls to the native SDK, and its events to JavaScript. Nothing is tracked or uploaded here.
@implementation RNMapHeroLiveTracking {
    MHLTBridge *_bridge;
}

RCT_EXPORT_MODULE(MapHeroLiveTracking)

+ (BOOL)requiresMainQueueSetup {
    return NO;
}

- (dispatch_queue_t)methodQueue {
    return dispatch_get_main_queue();
}

- (instancetype)init {
    if (self = [super init]) {
        __weak __typeof(self) weakSelf = self;
        _bridge = [[MHLTBridge alloc] initOnEvent:^(NSDictionary<NSString *, id> *event) {
            [weakSelf sendEventWithName:EventName body:event];
        }];
    }
    return self;
}

- (NSArray<NSString *> *)supportedEvents {
    return @[ EventName ];
}

- (void)startObserving {
    [_bridge attach];
}

- (void)stopObserving {
    [_bridge detach];
}

/// JavaScript is being reloaded or shut down. Tracking goes on.
- (void)invalidate {
    [_bridge detach];
    [super invalidate];
}

static void finish(BOOL succeeded, NSError *error, RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject) {
    if (succeeded) {
        resolve(nil);
    } else {
        reject(error.userInfo[@"code"] ?: @"internalError", error.localizedDescription, nil);
    }
}

RCT_EXPORT_METHOD(configure:(NSDictionary *)config
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    NSError *error;
    finish([_bridge configure:config clientName:Client error:&error], error, resolve, reject);
}

RCT_EXPORT_METHOD(startTracking:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    NSError *error;
    finish([_bridge startTrackingAndReturnError:&error], error, resolve, reject);
}

RCT_EXPORT_METHOD(stopTracking:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    [_bridge stopTracking];
    resolve(nil);
}

RCT_EXPORT_METHOD(isTracking:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    resolve(@(_bridge.isTracking));
}

RCT_EXPORT_METHOD(getTrackingStatus:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    resolve(_bridge.trackingStatus);
}

RCT_EXPORT_METHOD(updateUserId:(NSString *)userId
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    NSError *error;
    finish([_bridge updateUserId:userId error:&error], error, resolve, reject);
}

RCT_EXPORT_METHOD(updateInterval:(double)timeIntervalSeconds
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    NSError *error;
    finish([_bridge updateInterval:timeIntervalSeconds error:&error], error, resolve, reject);
}

RCT_EXPORT_METHOD(getPermissionStatus:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    resolve(_bridge.permissionStatus);
}

RCT_EXPORT_METHOD(requestPermissions:(BOOL)includeBackground
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    [_bridge requestPermissionsWithIncludeBackground:includeBackground
                                          completion:^(NSString *status) {
        resolve(status);
    }];
}

RCT_EXPORT_METHOD(getPendingLocationCount:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    resolve(@(_bridge.pendingLocationCount));
}

RCT_EXPORT_METHOD(setLoggingEnabled:(BOOL)enabled
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
    [_bridge setLoggingEnabled:enabled];
    resolve(nil);
}

#ifdef RCT_NEW_ARCH_ENABLED
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
    return std::make_shared<facebook::react::NativeMapHeroLiveTrackingSpecJSI>(params);
}
#endif

@end

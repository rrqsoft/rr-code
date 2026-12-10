#import <React/RCTUIManager.h>
#import <React/RCTViewManager.h>

@interface RrwSourceTextManager : RCTViewManager
@end

@implementation RrwSourceTextManager

RCT_EXPORT_MODULE(RrwSourceText)

- (UIView *)view {
  return [[UIView alloc] init];
}

@end

@interface RrwSourceTextRunManager : RCTViewManager
@end

@implementation RrwSourceTextRunManager

RCT_EXPORT_MODULE(RrwSourceTextRun)

- (UIView *)view {
  return nil;
}

@end

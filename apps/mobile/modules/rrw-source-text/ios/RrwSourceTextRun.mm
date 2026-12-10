#import "RrwSourceTextRun.h"
#import <React/RCTFabricComponentsPlugins.h>
#import "RrwSourceTextRunComponentDescriptor.h"
#import <react/renderer/components/RrwSourceTextSpec/Props.h>
#import <react/renderer/components/RrwSourceTextSpec/RCTComponentViewHelpers.h>

using namespace facebook::react;

@interface RrwSourceTextRun () <RCTRrwSourceTextRunViewProtocol>

@end

@implementation RrwSourceTextRun {
  NSString *_text;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider {
  return concreteComponentDescriptorProvider<
      RrwSourceTextRunComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame {
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps =
        std::make_shared<const RrwSourceTextRunProps>();
    _props = defaultProps;
  }
  return self;
}

- (void)updateProps:(Props::Shared const &)props
           oldProps:(Props::Shared const &)oldProps {
  const auto &oldViewProps =
      *std::static_pointer_cast<RrwSourceTextRunProps const>(_props);
  const auto &newViewProps =
      *std::static_pointer_cast<RrwSourceTextRunProps const>(props);

  if (newViewProps.text != oldViewProps.text) {
    NSString *text = [NSString stringWithUTF8String:newViewProps.text.c_str()];
    _text = text;
  }

  [super updateProps:props oldProps:oldProps];
}

+ (BOOL)shouldBeRecycled {
  return NO;
}

Class<RCTComponentViewProtocol> RrwSourceTextRunCls(void) {
  return RrwSourceTextRun.class;
}

@end

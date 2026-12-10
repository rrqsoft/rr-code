#pragma once

#include <react/renderer/components/RrwSourceTextSpec/EventEmitters.h>
#include <react/renderer/components/RrwSourceTextSpec/Props.h>
#include <react/renderer/components/RrwSourceTextSpec/States.h>
#include <react/renderer/components/view/ConcreteViewShadowNode.h>

namespace facebook::react {
extern const char RrwSourceTextRunComponentName[];

using RrwSourceTextRunShadowNode =
    ConcreteViewShadowNode<RrwSourceTextRunComponentName, RrwSourceTextRunProps,
                           RrwSourceTextRunEventEmitter, RrwSourceTextRunState>;
} // namespace facebook::react

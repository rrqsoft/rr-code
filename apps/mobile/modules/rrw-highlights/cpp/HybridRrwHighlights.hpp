#pragma once

#include "HybridRrwHighlightsSpec.hpp"

namespace margelo::nitro::rrwhighlights {

class HybridRrwHighlights : public HybridRrwHighlightsSpec {
public:
  HybridRrwHighlights() : HybridObject(TAG) {}

  std::optional<std::shared_ptr<ArrayBuffer>> tokenize(SourceText source,
                                                       double language) override;
};

} // namespace margelo::nitro::rrwhighlights

#pragma once

#include <RrwHighlights/HybridRrwHighlightsSpec.hpp>

namespace margelo::nitro::app::rrwhighlights {

class HybridRrwHighlights : public HybridRrwHighlightsSpec {
public:
  HybridRrwHighlights() = default;

  std::optional<ArrayBuffer> tokenize(const std::string& source, double language) override;
};

} // namespace margelo::nitro::app::rrwhighlights

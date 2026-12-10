set(RRWH_LEXER "${CMAKE_CURRENT_LIST_DIR}/../lexer")

add_library(RrwHighlightsLexer STATIC
  "${RRWH_LEXER}/rrw_highlights.c"
  "${RRWH_LEXER}/Vendor/highlights/highlights.c"
  "${RRWH_LEXER}/Vendor/wasm2c/wasm-rt-impl.c"
  "${RRWH_LEXER}/Vendor/wasm2c/wasm-rt-mem-impl.c"
)

set_target_properties(RrwHighlightsLexer PROPERTIES
  C_STANDARD 99
  C_EXTENSIONS ON
)

target_include_directories(RrwHighlightsLexer
  PUBLIC "${RRWH_LEXER}/include"
  PRIVATE
    "${RRWH_LEXER}"
    "${RRWH_LEXER}/Vendor"
    "${RRWH_LEXER}/Vendor/highlights"
    "${RRWH_LEXER}/Vendor/wasm2c"
)

# Plain malloc memory with explicit bounds checks: no guard-page signal handlers competing with ART.
target_compile_definitions(RrwHighlightsLexer PRIVATE
  WASM_RT_USE_MMAP=0
  WASM_RT_MEMCHECK_BOUNDS_CHECK=1
  WASM_RT_SKIP_SIGNAL_RECOVERY=1
)

# Generated lexers are several times slower unoptimized, so Debug builds use -O2 too.
target_compile_options(RrwHighlightsLexer PRIVATE -O2)

target_link_libraries(RrwHighlights RrwHighlightsLexer)

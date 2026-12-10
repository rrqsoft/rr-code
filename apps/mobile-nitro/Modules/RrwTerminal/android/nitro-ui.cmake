set(RRW_REPO_ROOT "${CMAKE_CURRENT_LIST_DIR}/../../../../..")
set(RRW_GHOSTTY_JNILIBS "${RRW_REPO_ROOT}/apps/mobile/modules/rrw-terminal/android/src/main/jniLibs")

add_library(rrw-ghostty-vt SHARED IMPORTED)
set_target_properties(
  rrw-ghostty-vt
  PROPERTIES IMPORTED_LOCATION "${RRW_GHOSTTY_JNILIBS}/${ANDROID_ABI}/libghostty-vt.so"
)

target_include_directories(
  RrwTerminal
  PRIVATE "${RRW_REPO_ROOT}/native/libghostty-vt/include"
)

target_link_libraries(RrwTerminal rrw-ghostty-vt log)

# RrwTerminal is linked into NitroUIRuntime as a STATIC archive without --whole-archive,
# so lld drops RrwTerminalJni.cpp.o because its Java_* JNI exports are only resolved via dlsym.
target_sources(
  NitroUIRuntime
  PRIVATE "${CMAKE_CURRENT_LIST_DIR}/src/main/cpp/RrwTerminalJni.cpp"
)
target_include_directories(
  NitroUIRuntime
  PRIVATE "${RRW_REPO_ROOT}/native/libghostty-vt/include"
)
target_link_libraries(NitroUIRuntime PRIVATE rrw-ghostty-vt log)

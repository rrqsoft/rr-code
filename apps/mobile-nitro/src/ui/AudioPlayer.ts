import { AudioPlayer, type AudioPlayerStatus } from "app-rrwuikit";

export type { AudioPlayerStatus };

export function createAudioPlayer(): AudioPlayer {
  return new AudioPlayer();
}

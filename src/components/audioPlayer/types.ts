import type { ImageSourcePropType } from "react-native";

export type AudioTabKey = "home" | "books" | "clouds" | "profile";

export interface AudioTabItem {
  key: AudioTabKey;
  label: string;
  route?: string;
}

export interface NowPlayingTrack {
  id: string;
  title: string;
  author: string;
  cover?: ImageSourcePropType | string;
  isPlaying: boolean;
  progress?: number; // 0..1 optional hairline scrubber
}
import React from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  type ImageSourcePropType,
} from "react-native";
import { Pause, Play, Volume2 } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import type { NowPlayingTrack } from "./types";

interface DockedAudioMiniPlayerProps {
  track: NowPlayingTrack;
  onTogglePlay: () => void;
  onOpenPlayer?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const DockedAudioMiniPlayer: React.FC<DockedAudioMiniPlayerProps> = ({
  track,
  onTogglePlay,
  onOpenPlayer,
}) => {
  const btnScale = useSharedValue(1);

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const coverSource: ImageSourcePropType | undefined =
    typeof track.cover === "string" ? { uri: track.cover } : track.cover;

  return (
    <View style={styles.darkCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open player for ${track.title}`}
        onPress={onOpenPlayer}
        style={styles.metaRow}
      >
        {coverSource ? (
          <Image source={coverSource} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={styles.coverFallback}>
            <Volume2 size={20} color="#E5E7EB" />
          </View>
        )}

        <View style={styles.textCol}>
          <Text numberOfLines={1} style={styles.title}>
            {track.title}
          </Text>
          <Text numberOfLines={1} style={styles.author}>
            {track.author}
          </Text>
        </View>
      </Pressable>

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={track.isPlaying ? "Pause audio" : "Play audio"}
        onPress={onTogglePlay}
        onPressIn={() => {
          btnScale.value = withSpring(0.9, { damping: 14, stiffness: 280 });
        }}
        onPressOut={() => {
          btnScale.value = withSpring(1, { damping: 14, stiffness: 240 });
        }}
        style={[styles.playButton, animatedBtnStyle]}
      >
        {track.isPlaying ? (
          <Pause size={22} color="#141210" fill="#141210" strokeWidth={2.2} />
        ) : (
          <Play
            size={22}
            color="#141210"
            fill="#141210"
            strokeWidth={2.2}
            style={{ marginLeft: 2 }}
          />
        )}
      </AnimatedPressable>
    </View>
  );
};

const styles = StyleSheet.create({
  darkCard: {
    backgroundColor: "#141210",
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 38, // Extra bottom tuck so the white tab bar overlaps cleanly
    marginBottom: -22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  metaRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minWidth: 0,
  },
  cover: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: "#262320",
  },
  coverFallback: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: "#262320",
    alignItems: "center",
    justifyContent: "center",
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  author: {
    color: "#B8B4AE",
    fontSize: 15,
    fontWeight: "400",
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
});
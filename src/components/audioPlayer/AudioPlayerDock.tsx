import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { DockedAudioMiniPlayer } from "./DockedAudioMiniPlayer";
import { DockedTabBar, DEFAULT_AUDIO_TABS } from "./DockedTabBar";
import type { AudioTabItem, AudioTabKey, NowPlayingTrack } from "./types";

interface AudioPlayerDockProps {
  track?: NowPlayingTrack | null;
  activeTab: AudioTabKey;
  tabs?: AudioTabItem[];
  onSelectTab: (key: AudioTabKey) => void;
  onTogglePlay: () => void;
  onOpenPlayer?: () => void;
}

export const AudioPlayerDock: React.FC<AudioPlayerDockProps> = ({
  track,
  activeTab,
  tabs = DEFAULT_AUDIO_TABS,
  onSelectTab,
  onTogglePlay,
  onOpenPlayer,
}) => {
  const insets = useSafeAreaInsets();

  // Keep the last non-null track rendered during the slide-out animation.
  const [renderedTrack, setRenderedTrack] = useState<NowPlayingTrack | null>(
    track ?? null,
  );
  const [popKey, setPopKey] = useState(0);

  const reveal = useSharedValue(track ? 1 : 0);

  useEffect(() => {
    if (track) {
      const isNewAlbum = renderedTrack?.id !== track.id;
      setRenderedTrack(track);

      if (isNewAlbum) {
        // Snap slightly down before popping up so switching albums feels alive.
        reveal.value = 0;
        setPopKey((k) => k + 1);
        reveal.value = withSpring(1, {
          damping: 16,
          stiffness: 230,
          mass: 0.85,
        });
      } else {
        reveal.value = withSpring(1, {
          damping: 18,
          stiffness: 240,
        });
      }
    } else {
      reveal.value = withTiming(
        0,
        { duration: 200, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(setRenderedTrack)(null);
          }
        },
      );
    }
  }, [track, renderedTrack?.id, reveal]);

  const miniPopStyle = useAnimatedStyle(() => {
    const t = reveal.value;
    return {
      opacity: t,
      transform: [
        { translateY: (1 - t) * 56 },
        { scale: 0.94 + t * 0.06 },
      ],
    };
  });

  return (
    <View pointerEvents="box-none" style={styles.outerWrap}>
      <View style={styles.dockShell}>
        {renderedTrack ? (
          <Animated.View
            key={`${renderedTrack.id}-${popKey}`}
            style={[styles.miniLayer, miniPopStyle]}
          >
            <DockedAudioMiniPlayer
              track={renderedTrack}
              onTogglePlay={onTogglePlay}
              onOpenPlayer={onOpenPlayer}
            />
          </Animated.View>
        ) : null}

        <View style={styles.tabLayer}>
          <DockedTabBar
            tabs={tabs}
            activeKey={activeTab}
            bottomInset={insets.bottom}
            onSelect={onSelectTab}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    width: "100%",
    backgroundColor: "transparent",
    paddingHorizontal: 10,
  },
  dockShell: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    borderRadius: 34,
    overflow: "hidden",
    backgroundColor: "transparent",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
  miniLayer: {
    zIndex: 1,
  },
  tabLayer: {
    zIndex: 2,
  },
});
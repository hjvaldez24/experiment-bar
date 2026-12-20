import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { router } from "expo-router";
import {
  AudioPlayerDock,
  type AudioTabKey,
  type NowPlayingTrack,
} from "../components/audioPlayer";

type AlbumSeed = Omit<NowPlayingTrack, "isPlaying">;

const ALBUMS: AlbumSeed[] = [
  {
    id: "man-who-laughs",
    title: "The Man Who Laughs",
    author: "Victor Hugo",
  },
  {
    id: "crime-and-punishment",
    title: "Crime and Punishment",
    author: "Fyodor Dostoevsky",
  },
  {
    id: "meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
  },
  {
    id: "atomic-habits",
    title: "Atomic Habits",
    author: "James Clear",
  },
  {
    id: "the-count-of-monte-cristo",
    title: "The Count of Monte Cristo",
    author: "Alexandre Dumas",
  },
];

export default function Index() {
  const [activeTab, setActiveTab] = useState<AudioTabKey>("home");
  const [activeTrack, setActiveTrack] = useState<NowPlayingTrack | null>(null);

  const handleSelectAlbum = (album: AlbumSeed) => {
    setActiveTrack((prev) => {
      if (prev?.id === album.id) {
        return { ...prev, isPlaying: !prev.isPlaying };
      }
      return { ...album, isPlaying: true };
    });
  };

  const handleTogglePlay = () => {
    setActiveTrack((prev) =>
      prev ? { ...prev, isPlaying: !prev.isPlaying } : null,
    );
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>my-first-app sandbox</Text>
        <Text style={styles.heading}>Pick an album to pop up the dock</Text>
        <Text style={styles.subtext}>
          Tap any album below to slide the dark mini-player up into the
          navigation dock, or jump into the text-marking reader experiment.
        </Text>

        <View style={styles.sandboxRow}>
          <Pressable
            style={styles.readerBtn}
            onPress={() => router.push("/reader")}
          >
            <Text style={styles.readerBtnText}>Open Marking Reader</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => router.push("/hold-test")}
          >
            <Text style={styles.secondaryBtnText}>Hold Test</Text>
          </Pressable>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={styles.clearBtn}
            onPress={() => setActiveTrack(null)}
          >
            <Text style={styles.clearBtnText}>Clear / Collapse</Text>
          </Pressable>
          <Text style={styles.tabBadge}>Tab: {activeTab}</Text>
        </View>

        <View style={styles.albumList}>
          {ALBUMS.map((album) => {
            const isSelected = activeTrack?.id === album.id;
            return (
              <Pressable
                key={album.id}
                onPress={() => handleSelectAlbum(album)}
                style={[
                  styles.albumCard,
                  isSelected && styles.albumCardSelected,
                ]}
              >
                <View style={styles.albumArt}>
                  <Text style={styles.albumArtText}>
                    {album.title.slice(0, 2).toUpperCase()}
                  </Text>
                </View>

                <View style={styles.albumMeta}>
                  <Text numberOfLines={1} style={styles.albumTitle}>
                    {album.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.albumAuthor}>
                    {album.author}
                  </Text>
                </View>

                <Text style={styles.albumAction}>
                  {isSelected
                    ? activeTrack?.isPlaying
                      ? "Playing"
                      : "Paused"
                    : "Pop up"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View pointerEvents="box-none" style={styles.dockOverlay}>
        <AudioPlayerDock
          track={activeTrack}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onTogglePlay={handleTogglePlay}
          onOpenPlayer={handleTogglePlay}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#E5E5E7",
  },
  scrollContent: {
    paddingTop: 64,
    paddingHorizontal: 20,
    paddingBottom: 220,
    gap: 12,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: "#6B7280",
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#141210",
  },
  subtext: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
  },
  sandboxRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  readerBtn: {
    flex: 1,
    backgroundColor: "#FF5500",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  readerBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryBtn: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  secondaryBtnText: {
    color: "#141210",
    fontSize: 14,
    fontWeight: "600",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 4,
  },
  clearBtn: {
    backgroundColor: "#141210",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  clearBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  tabBadge: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  albumList: {
    gap: 10,
  },
  albumCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  albumCardSelected: {
    borderColor: "#FF5500",
  },
  albumArt: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#141210",
    alignItems: "center",
    justifyContent: "center",
  },
  albumArtText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  albumMeta: {
    flex: 1,
    gap: 2,
  },
  albumTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#141210",
  },
  albumAuthor: {
    fontSize: 13,
    color: "#6B7280",
  },
  albumAction: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FF5500",
  },
  dockOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Clipboard,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Speech from "expo-speech";
import {
  SelectionMenu,
  getActiveBookmark,
  isParagraphBookmarked,
  isSelectionHighlighted,
  replaceSingleBookmark,
  toggleHighlight,
  type MarkScope,
  type SpokenCursor,
  type TextMark,
  type TextSelection,
} from "@/marking";

const SAMPLE_PARAGRAPHS = [
  "The terrible crime that forms the basis of this tale is described with such staggering veracity, in such subtle detail, that one finds oneself involuntarily experiencing the peripeteias of this drama.",
  "As the subsequent parts of the novel began to appear it acquired the status of a social and public event. Critics recalled that it was the literary sensation of the year.",
  "Tap any single word to test word highlighting, or long-press an entire paragraph to test paragraph highlighting and bookmarking.",
];

export default function MarkingTestScreen() {
  const [marks, setMarks] = useState<TextMark[]>([]);
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [cursor, setCursor] = useState<SpokenCursor | null>(null);

  const cursorRef = useRef<SpokenCursor | null>(null);
  const speakingRef = useRef(false);
  const webTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearWebTimer = () => {
    if (webTimerRef.current) {
      clearInterval(webTimerRef.current);
      webTimerRef.current = null;
    }
  };

  const commitBookmarkAtCursor = useCallback((nextCursor: SpokenCursor | null) => {
    if (!nextCursor) return;
    const paragraph = SAMPLE_PARAGRAPHS[nextCursor.paragraphIndex];
    if (!paragraph) return;

    const bookmarkSelection: TextSelection & { wordIndex: number } = {
      id: `p-${nextCursor.paragraphIndex}`,
      text: paragraph,
      paragraphIndex: nextCursor.paragraphIndex,
      startOffset: nextCursor.wordIndex,
      endOffset: nextCursor.wordIndex,
      scope: "paragraph",
      wordIndex: nextCursor.wordIndex,
    };

    setMarks((prev) => replaceSingleBookmark(prev, bookmarkSelection));
  }, []);

  const stopAudioAndSyncBookmark = useCallback(() => {
    clearWebTimer();
    const lastCursor = cursorRef.current;
    speakingRef.current = false;
    setIsSpeaking(false);

    try {
      Speech.stop();
    } catch {
      // Ignore if Speech is unavailable in current runtime
    }

    if (lastCursor) {
      commitBookmarkAtCursor(lastCursor);
    }
  }, [commitBookmarkAtCursor]);

  const startAudioFrom = useCallback(
    (paragraphIndex: number, startWordIndex = 0) => {
      const paragraph = SAMPLE_PARAGRAPHS[paragraphIndex];
      if (!paragraph) return;

      clearWebTimer();
      try {
        Speech.stop();
      } catch {
        // Ignore if unavailable
      }

      const words = paragraph.split(" ");
      const safeWordIndex = Math.max(0, Math.min(startWordIndex, words.length - 1));
      const spokenSlice = words.slice(safeWordIndex).join(" ");

      const initialCursor: SpokenCursor = {
        paragraphIndex,
        wordIndex: safeWordIndex,
        text: spokenSlice,
      };
      cursorRef.current = initialCursor;
      setCursor(initialCursor);
      speakingRef.current = true;
      setIsSpeaking(true);

      // Advance word cursor on web/fallback so stopping mid-paragraph moves the bookmark accurately
      let currentWord = safeWordIndex;
      webTimerRef.current = setInterval(() => {
        if (!speakingRef.current) return;
        currentWord = Math.min(currentWord + 1, words.length - 1);
        const updated: SpokenCursor = {
          paragraphIndex,
          wordIndex: currentWord,
          text: words.slice(currentWord).join(" "),
        };
        cursorRef.current = updated;
        setCursor(updated);
      }, 450);

      try {
        Speech.speak(spokenSlice, {
          onDone: () => {
            clearWebTimer();
            const finalCursor: SpokenCursor = {
              paragraphIndex,
              wordIndex: words.length - 1,
              text: words[words.length - 1] ?? "",
            };
            cursorRef.current = finalCursor;
            setCursor(finalCursor);
            speakingRef.current = false;
            setIsSpeaking(false);
            commitBookmarkAtCursor(finalCursor);
          },
          onStopped: () => {
            clearWebTimer();
            speakingRef.current = false;
            setIsSpeaking(false);
            if (cursorRef.current) {
              commitBookmarkAtCursor(cursorRef.current);
            }
          },
          onError: () => {
            clearWebTimer();
            speakingRef.current = false;
            setIsSpeaking(false);
          },
        });
      } catch {
        // Fallback timer keeps cursor moving even without native TTS
      }
    },
    [commitBookmarkAtCursor],
  );

  // Setting a bookmark replaces any old bookmark and immediately starts audio at that spot
  const handleSetBookmarkAndPlay = useCallback(
    (target: TextSelection) => {
      const wordIndex = target.startOffset ?? 0;
      setMarks((prev) =>
        replaceSingleBookmark(prev, { ...target, wordIndex }),
      );
      startAudioFrom(target.paragraphIndex, wordIndex);
    },
    [startAudioFrom],
  );

  useEffect(() => {
    return () => {
      clearWebTimer();
      try {
        Speech.stop();
      } catch {
        // Ignore on unmount
      }
    };
  }, []);

  const handleHighlight = (scope: MarkScope) => {
    if (!selection) return;
    setMarks((prev) => toggleHighlight(prev, selection, scope));
    setSelection(null);
  };

  const handleBookmark = () => {
    if (!selection) return;
    const alreadyBookmarked = isParagraphBookmarked(marks, selection.paragraphIndex);
    if (alreadyBookmarked) {
      stopAudioAndSyncBookmark();
      setMarks((prev) => replaceSingleBookmark(prev, undefined));
    } else {
      handleSetBookmarkAndPlay(selection);
    }
    setSelection(null);
  };

  const handleCopy = () => {
    if (!selection) return;
    Clipboard.setString(selection.text);
    Alert.alert("Copied", selection.text);
    setSelection(null);
  };

  const activeBookmark = getActiveBookmark(marks);
  const isHighlighted = selection
    ? isSelectionHighlighted(marks, selection)
    : false;
  const isBookmarked = selection
    ? isParagraphBookmarked(marks, selection.paragraphIndex)
    : false;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.audioBar}>
          <Text style={styles.audioStatus}>
            {isSpeaking && cursor
              ? `Speaking P${cursor.paragraphIndex + 1} · word ${cursor.wordIndex + 1}`
              : activeBookmark
                ? `Bookmark @ P${activeBookmark.paragraphIndex + 1} · word ${(activeBookmark.startOffset ?? 0) + 1}`
                : "No bookmark set"}
          </Text>
          <Pressable
            style={styles.audioBtn}
            onPress={() => {
              if (isSpeaking) {
                stopAudioAndSyncBookmark();
              } else if (activeBookmark) {
                startAudioFrom(
                  activeBookmark.paragraphIndex,
                  activeBookmark.startOffset ?? 0,
                );
              } else {
                handleSetBookmarkAndPlay({
                  id: "p-0",
                  text: SAMPLE_PARAGRAPHS[0],
                  paragraphIndex: 0,
                  startOffset: 0,
                  endOffset: 0,
                  scope: "paragraph",
                });
              }
            }}
          >
            <Text style={styles.audioBtnText}>
              {isSpeaking ? "Stop & Save Bookmark" : "Play From Bookmark"}
            </Text>
          </Pressable>
        </View>

        {SAMPLE_PARAGRAPHS.map((paragraph, pIndex) => {
          const bookmarked = isParagraphBookmarked(marks, pIndex);
          const paragraphHighlighted = isSelectionHighlighted(marks, {
            paragraphIndex: pIndex,
            text: paragraph,
            scope: "paragraph",
          });
          const words = paragraph.split(" ");

          return (
            <Pressable
              key={pIndex}
              onLongPress={() =>
                setSelection({
                  id: `p-${pIndex}`,
                  text: paragraph,
                  paragraphIndex: pIndex,
                  startOffset: 0,
                  endOffset: words.length - 1,
                  scope: "paragraph",
                })
              }
              style={[
                styles.paragraphBox,
                paragraphHighlighted && styles.paragraphHighlighted,
                bookmarked && styles.paragraphBookmarked,
              ]}
            >
              <Text style={styles.paragraphText}>
                {words.map((word, wIndex) => {
                  const isSpokenWord =
                    cursor?.paragraphIndex === pIndex &&
                    cursor.wordIndex === wIndex;
                  const isSavedWord = marks.some(
                    (m) =>
                      m.kind === "highlight" &&
                      m.paragraphIndex === pIndex &&
                      m.scope === "word" &&
                      typeof m.startOffset === "number" &&
                      typeof m.endOffset === "number" &&
                      wIndex >= m.startOffset &&
                      wIndex <= m.endOffset,
                  );

                  return (
                    <Text
                      key={wIndex}
                      onPress={() =>
                        setSelection({
                          id: `p-${pIndex}-w-${wIndex}`,
                          text: word.replace(/[.,!?;:]/g, ""),
                          paragraphIndex: pIndex,
                          startOffset: wIndex,
                          endOffset: wIndex,
                          scope: "word",
                        })
                      }
                      style={[
                        isSavedWord && styles.wordHighlighted,
                        isSpokenWord && styles.wordSpeaking,
                      ]}
                    >
                      {word}{" "}
                    </Text>
                  );
                })}
              </Text>
              {bookmarked && <Text style={styles.badge}>Active Bookmark</Text>}
            </Pressable>
          );
        })}
      </ScrollView>

      <SelectionMenu
        selection={selection}
        isHighlighted={isHighlighted}
        isBookmarked={isBookmarked}
        onHighlight={handleHighlight}
        onBookmark={handleBookmark}
        onCopy={handleCopy}
        onClose={() => setSelection(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#faf6ee" },
  content: { padding: 20, paddingBottom: 180, gap: 16 },
  audioBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1b1a19",
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  audioStatus: { color: "#faf6ee", fontSize: 12, fontWeight: "600", flex: 1 },
  audioBtn: {
    backgroundColor: "#ff5500",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  audioBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  paragraphBox: {
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "transparent",
  },
  paragraphHighlighted: { backgroundColor: "#fff1c2" },
  paragraphBookmarked: { borderLeftColor: "#ff5500" },
  paragraphText: { fontSize: 16, lineHeight: 26, color: "#1b1a19" },
  wordHighlighted: { backgroundColor: "#ffc778" },
  wordSpeaking: { backgroundColor: "#fde68a", fontWeight: "700" },
  badge: { marginTop: 6, fontSize: 11, fontWeight: "600", color: "#ff5500" },
});
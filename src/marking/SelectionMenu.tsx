import React, { useState, useEffect } from "react";
import { Pressable, Text, View, StyleSheet } from "react-native";
import {
  BookmarkMinus,
  BookmarkPlus,
  Copy,
  Highlighter,
  X,
} from "lucide-react-native";
import type { MarkScope, TextSelection } from "./types";

export function SelectionMenu({
  selection,
  isHighlighted,
  isBookmarked,
  onHighlight,
  onBookmark,
  onCopy,
  onClose,
}: {
  selection: TextSelection | null;
  isHighlighted: boolean;
  isBookmarked: boolean;
  onHighlight: (scope: MarkScope) => void;
  onBookmark: () => void;
  onCopy: () => void;
  onClose: () => void;
}) {
  const [scope, setScope] = useState<MarkScope>("word");

  useEffect(() => {
    if (selection) setScope(selection.scope);
  }, [selection]);

  if (!selection) return null;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.pills}>
          {(["word", "paragraph"] as const).map((mode) => {
            const active = scope === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => setScope(mode)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>
                  {mode === "word" ? "Word" : "Paragraph"}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <X size={16} color="#c7c2ba" />
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => onHighlight(scope)} style={styles.actionBtn}>
          <Highlighter
            size={18}
            color={isHighlighted ? "#ffc778" : "#fff"}
            strokeWidth={1.8}
          />
          <Text
            style={[
              styles.actionLabel,
              isHighlighted && styles.actionLabelActive,
            ]}
          >
            {isHighlighted ? "Unhighlight" : "Highlight"}
          </Text>
        </Pressable>

        <Pressable onPress={onBookmark} style={styles.actionBtn}>
          {isBookmarked ? (
            <BookmarkMinus size={18} color="#ffc778" strokeWidth={1.8} />
          ) : (
            <BookmarkPlus size={18} color="#fff" strokeWidth={1.8} />
          )}
          <Text
            style={[
              styles.actionLabel,
              isBookmarked && styles.actionLabelActive,
            ]}
          >
            {isBookmarked ? "Remove" : "Bookmark"}
          </Text>
        </Pressable>

        <Pressable onPress={onCopy} style={styles.actionBtn}>
          <Copy size={18} color="#fff" strokeWidth={1.8} />
          <Text style={styles.actionLabel}>Copy</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: "#1b1a19",
    borderRadius: 16,
    padding: 10,
    gap: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pills: {
    flexDirection: "row",
    gap: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillActive: {
    backgroundColor: "#383430",
  },
  pillText: {
    fontSize: 11,
    color: "#c7c2ba",
    fontWeight: "600",
  },
  pillTextActive: {
    color: "#ffc778",
  },
  closeBtn: {
    padding: 4,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 6,
  },
  actionLabel: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "500",
  },
  actionLabelActive: {
    color: "#ffc778",
  },
});
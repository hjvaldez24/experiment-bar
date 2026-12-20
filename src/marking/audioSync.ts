import type { TextMark, TextSelection } from "./types";

export interface SpokenCursor {
  paragraphIndex: number;
  wordIndex: number;
  text: string;
}

/** Keep at most one bookmark in the list, optionally replacing it with a new one. */
export function replaceSingleBookmark(
  marks: readonly TextMark[],
  nextBookmark?: TextSelection & { wordIndex?: number },
): TextMark[] {
  const withoutBookmarks = marks.filter((m) => m.kind !== "bookmark");
  if (!nextBookmark) return withoutBookmarks;

  const wordIndex = nextBookmark.wordIndex ?? nextBookmark.startOffset ?? 0;

  return [
    ...withoutBookmarks,
    {
      ...nextBookmark,
      id: `bookmark-p-${nextBookmark.paragraphIndex}`,
      startOffset: wordIndex,
      endOffset: nextBookmark.endOffset ?? wordIndex,
      scope: "paragraph",
      kind: "bookmark",
      createdAt: Date.now(),
    },
  ];
}

export function getActiveBookmark(
  marks: readonly TextMark[],
): TextMark | undefined {
  return marks.find((m) => m.kind === "bookmark");
}
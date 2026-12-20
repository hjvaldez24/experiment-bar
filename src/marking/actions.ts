import type { MarkScope, TextMark, TextSelection } from "./types";

export function isParagraphBookmarked(
  marks: readonly TextMark[],
  paragraphIndex: number,
) {
  return marks.some(
    (m) => m.kind === "bookmark" && m.paragraphIndex === paragraphIndex,
  );
}

export function isSelectionHighlighted(
  marks: readonly TextMark[],
  selection: Pick<TextSelection, "paragraphIndex" | "text" | "scope">,
) {
  return marks.some(
    (m) =>
      m.kind === "highlight" &&
      m.paragraphIndex === selection.paragraphIndex &&
      m.text === selection.text &&
      m.scope === selection.scope,
  );
}

export function toggleHighlight(
  marks: TextMark[],
  selection: TextSelection,
  scope: MarkScope = selection.scope,
  color = "#ffc778",
): TextMark[] {
  const exists = marks.some(
    (m) =>
      m.kind === "highlight" &&
      m.paragraphIndex === selection.paragraphIndex &&
      m.text === selection.text &&
      m.scope === scope,
  );

  if (exists) {
    return marks.filter(
      (m) =>
        !(
          m.kind === "highlight" &&
          m.paragraphIndex === selection.paragraphIndex &&
          m.text === selection.text &&
          m.scope === scope
        ),
    );
  }

  return [
    ...marks,
    {
      ...selection,
      scope,
      kind: "highlight",
      color,
      createdAt: Date.now(),
    },
  ];
}

export function toggleBookmark(
  marks: TextMark[],
  selection: TextSelection,
): TextMark[] {
  const exists = isParagraphBookmarked(marks, selection.paragraphIndex);

  if (exists) {
    return marks.filter(
      (m) =>
        !(
          m.kind === "bookmark" && m.paragraphIndex === selection.paragraphIndex
        ),
    );
  }

  return [
    ...marks,
    {
      ...selection,
      scope: "paragraph",
      kind: "bookmark",
      createdAt: Date.now(),
    },
  ];
}
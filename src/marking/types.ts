export type MarkScope = "word" | "paragraph";

export type MarkKind = "highlight" | "bookmark";

export interface TextSelection {
  id: string;
  text: string;
  paragraphIndex: number;
  startOffset?: number;
  endOffset?: number;
  scope: MarkScope;
}

export interface TextMark extends TextSelection {
  kind: MarkKind;
  color?: string;
  createdAt: number;
}
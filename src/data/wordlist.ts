import englishWords from 'an-array-of-english-words'




// NOTE: These are words which are valid to be guessed by the user.
// Use a Set for O(1) membership checks and normalize to lowercase.
export const VALID_WORDS: Set<string> = new Set(
  englishWords
    .filter((word: string) => word.length === 5)
    .map((w: string) => w.toLowerCase()),
);


// NOTE : These are selected by system to be guessed by user
export const TARGET_WORDS: readonly string[] = [
  "react",
  "state",
  "props",
  "hooks",
  "event",
  "style",
  "class",
  "mount",
  "scope",
  "array",
  "async",
  "await",
  "break",
  "catch",
  "const",
  "debug",
  "error",
  "false",
  "fetch",
] as const;

// A Set view of the target words for fast membership checks.
export const TARGET_WORD_SET: Set<string> = new Set(TARGET_WORDS.map((w) => w.toLowerCase()));

export type VaildWord = string

export type TargetWord = (typeof TARGET_WORDS)[number];
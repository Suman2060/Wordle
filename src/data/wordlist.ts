import englishWords from 'an-array-of-english-words'




// NOTE: These are word which are valid to be guessed by User.
export const VALID_WORDS: string[] = englishWords.filter((word: string) => {
  if (word.length === 5) {
    return true
  }
  return false

    ;

})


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

export type VaildWord = string

export type TargetWord = (typeof TARGET_WORDS)[number];
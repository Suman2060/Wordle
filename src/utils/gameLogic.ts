import {
    VALID_WORDS,
    TARGET_WORDS,
    VaildWord,
    TargetWord,
} from '../data/wordlist'
import { TileState, GameGuess } from "../types/games"


export const getRandomWord = (): string => {
    const randomIndex = Math.floor(Math.random() * TARGET_WORDS.length)
    console.log(TARGET_WORDS[randomIndex])
    return TARGET_WORDS[randomIndex].toLocaleLowerCase();
};


export const isValidWord = (word: string): boolean => {
    const lowerWord = word.toLocaleLowerCase();
    return VALID_WORDS.includes(lowerWord as VaildWord) || TARGET_WORDS.includes(lowerWord as TargetWord);
}; //It check the isValidword is include in Valid word or Target word

export const checkGuess = (guess: string, TargetWord: string): TileState[] => {
    const result: TileState[] = [];
    const guessArray = guess.toLocaleLowerCase().split("");
    const targetArray = TargetWord.toLocaleLowerCase().split("")
    const targetLetterCount: Record<string, number> = {};

    // Count occurance of each letter in target word
    targetArray.forEach((letter) => {
        targetLetterCount[letter] = (targetLetterCount[letter] || 0) + 1;
    });
    // Frist pass: Mark correct positions
    // TOBE ASKED
    guessArray.forEach((letter, index) => {
        if (letter === targetArray[index]) {
            result[index] = TileState.CORRECT;
            targetLetterCount[letter]--;
        }  /// This function where condition is matched
    });

    // Second Pass: MArk present/absent
    guessArray.forEach((letter, index) => {
        if (result[index]) return;

        if (targetLetterCount[letter] > 0) {
            result[index] = TileState.PRESENT;
            targetLetterCount[letter]--;
        } else {
            result[index] = TileState.ABSENT;
        }
    });
    return result
    // 
}

export const isGameWon = (guess: string, TargetWord: string): boolean => {
    return guess.toLocaleLowerCase() === TargetWord.toLocaleLowerCase()
}

export const createGameGuess = (
    word: string,
    states: TileState[],
): GameGuess => {
    return { word, states };
};

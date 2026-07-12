import {
    VALID_WORDS,
    TARGET_WORDS,
    TARGET_WORD_SET,
} from '../data/wordlist'
import { TileState, GameGuess } from "../types/games"


export const getRandomWord = (): string => {
    const randomIndex = Math.floor(Math.random() * TARGET_WORDS.length)
    console.log(TARGET_WORDS[randomIndex])
    return TARGET_WORDS[randomIndex].toLocaleLowerCase();
};
export const isValidWord = (word: string): boolean => {
    const w = word.toLowerCase();
    return VALID_WORDS.has(w) || TARGET_WORD_SET.has(w);
}; 

export const checkGuess = (guess: string, TargetWord: string): TileState[] => {
    const result: TileState[] = [];
    const guessArray = guess.toLocaleLowerCase().split("");
    const targetArray = TargetWord.toLocaleLowerCase().split("")
    const targetLetterCount: Record<string, number> = {};

    
    targetArray.forEach((letter) => {
        targetLetterCount[letter] = (targetLetterCount[letter] || 0) + 1;
    });
 
    guessArray.forEach((letter, index) => {
        if (letter === targetArray[index]) {
            result[index] = TileState.CORRECT;
            targetLetterCount[letter]--;
        }else if (targetLetterCount[letter]>0){
            result[index] = TileState.PRESENT;
            targetLetterCount[letter] --;
        }else{
            result[index] = TileState.ABSENT;
        }
  
    });
    return result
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

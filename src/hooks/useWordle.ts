import { useCallback, useEffect, useState } from "react";
import { GameGuess, GameState } from "../types/games";
import { checkGuess, createGameGuess, getRandomWord, isGameWon, isValidWord } from "../utils/gameLogic";
import { GAME_CONFIG } from "../utils/constants";

interface UseWordleReturn {
  targetWord: string;
  guesses: GameGuess[];
  currentGuess: string;
  gameState: GameState;
  error: string;
  isRevealing: boolean;
  addLetter: (letter: string) => void;
  removeLetter: () => void;
  submitGuess: () => void;
  newGame: () => void;
}

export const useWordle = (): UseWordleReturn => {
  const [targetWord, setTargetWord] = useState<string>("");
  const [guesses, setGuesses] = useState<GameGuess[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>("");
  const [gameState, setGameState] = useState<GameState>(GameState.PLAYING);
  const [error, setError] = useState<string>("");
  const [isRevealing, setIsRevealing] = useState<boolean>(false);

  const newGame = useCallback(() => {
    setTargetWord(getRandomWord());
    setGuesses([]);
    setCurrentGuess("");
    setGameState(GameState.PLAYING);
    setError("");
    setIsRevealing(false);
  }, []);

  // Initialize game on first load
  useEffect(() => {
    newGame();
  }, []);

  const addLetter = useCallback(
    (letter: string) => {
      if (
        currentGuess.length < GAME_CONFIG.WORD_LENGTH &&
        gameState === GameState.PLAYING
      ) {
        setCurrentGuess((prev) => prev + letter.toLowerCase());
      }
    },
    [currentGuess.length, gameState],
  );

  const removeLetter = useCallback(() => {
    setCurrentGuess((prev) => prev.slice(0, -1));
  }, []);

  const submitGuess = useCallback(() => {
    if (currentGuess.length !== GAME_CONFIG.WORD_LENGTH) {
      setError("Word must be 5 letters long");
      setTimeout(() => setError(""), 2000);
      return;
    }

    if (!isValidWord(currentGuess)) {
      setError("Not a valid word");
      setTimeout(() => setError(""), 2000);
      return;
    }

    setIsRevealing(true);
    setError("");

    // Simulate flip animation delay before updating state
    setTimeout(() => {
      const guessStates = checkGuess(currentGuess, targetWord);
      const newGuess = createGameGuess(currentGuess, guessStates);

      setGuesses((prev) => {
        const updatedGuesses = [...prev, newGuess];
        if (isGameWon(currentGuess, targetWord)) {
          setGameState(GameState.WIN);
        } else if (updatedGuesses.length >= GAME_CONFIG.MAX_ATTEMPTS) {
          setGameState(GameState.LOSS);
        }
        return updatedGuesses;
      });
      setCurrentGuess("");
      setIsRevealing(false);
    }, 1000);
  }, [currentGuess, targetWord, guesses.length]);



  return {
    targetWord,
    guesses,
    currentGuess,
    gameState,
    error,
    isRevealing,
    addLetter,
    removeLetter,
    submitGuess,
    newGame,
  };
};
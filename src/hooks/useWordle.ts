import { useCallback, useEffect, useState, useRef } from "react";
import { GameGuess, GameState } from "../types/games";
import { checkGuess, createGameGuess, getRandomWord, isGameWon, isValidWord } from "../utils/gameLogic";
import { GAME_CONFIG, ANIMATION_DURATION, FLIP_ANIMATION_DELAY } from "../utils/constants";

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
  currentAttempt: number;
}

export const useWordle = (): UseWordleReturn => {
  const [targetWord, setTargetWord] = useState<string>("");
  const [guesses, setGuesses] = useState<GameGuess[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>("");
  const [gameState, setGameState] = useState<GameState>(GameState.PLAYING);
  const [error, setError] = useState<string>("");
  const [isRevealing, setIsRevealing] = useState<boolean>(false);
  const [currentAttempt, setCurrentAttempt] = useState<number>(0);
  const lastRevealIndexRef = useRef<number | null>(null);

  const newGame = useCallback(() => {
    setTargetWord(getRandomWord());
    setGuesses([]);
    setCurrentGuess("");
    setGameState(GameState.PLAYING);
    setError("");
    setIsRevealing(false);
    setCurrentAttempt(0);
    lastRevealIndexRef.current = null;
  }, []);

  // Initialize game on first load
  useEffect(() => {
    newGame();
   
  }, [newGame]);

  const addLetter = useCallback(
    (letter: string) => {
      if (isRevealing) return;
      if (
        currentGuess.length < GAME_CONFIG.WORD_LENGTH &&
        gameState === GameState.PLAYING
      ) {
        setCurrentGuess((prev) => prev + letter.toLowerCase());
      }
    },
    [currentGuess.length, gameState, isRevealing],
  );

  const removeLetter = useCallback(() => {
    if (isRevealing || gameState !== GameState.PLAYING) return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  }, [isRevealing, gameState]);
// NOTE: It check 
  const submitGuess = useCallback(() => {
    if (isRevealing || gameState !== GameState.PLAYING) {
      return;
    }

    if (currentGuess.length !== GAME_CONFIG.WORD_LENGTH) {
      setError("Word must be 5 letters long");
       return;
    }

    if (!isValidWord(currentGuess)) {
      setError("Not a valid word");
      return;
    }




    // Score the guess immediately so the board can render colored tiles while
    // the flip animation runs. Mark the row as revealing and clear state
    // after the animation duration.
    const submitted = currentGuess;
    const guessStates = checkGuess(submitted, targetWord);
    const newGuess = createGameGuess(submitted, guessStates);

    setError("");
    setIsRevealing(true);

    // Append the scored guess and record its index for the reveal lifecycle.
    setGuesses((prev) => {
      const nextIndex = prev.length;
      lastRevealIndexRef.current = nextIndex;
      setCurrentAttempt(nextIndex);
      return [...prev, newGuess];
    });

    // Clear the typed guess immediately so it doesn't render below the
    // revealed row while the animation runs.
    setCurrentGuess("");

    // Compute animation duration deterministically instead of a magic number.
    const revealDuration = ANIMATION_DURATION + FLIP_ANIMATION_DELAY * GAME_CONFIG.WORD_LENGTH;

    setTimeout(() => {
      const revealIndex = lastRevealIndexRef.current ?? 0;

      // Decide win/loss after the reveal completes so the modal doesn't
      // interrupt the animation.
      if (isGameWon(submitted, targetWord)) {
        setGameState(GameState.WIN);
      } else if (revealIndex + 1 >= GAME_CONFIG.MAX_ATTEMPTS) {
        setGameState(GameState.LOSS);
      }

      setIsRevealing(false);
      lastRevealIndexRef.current = null;
    }, revealDuration);
  }, [currentGuess, targetWord, gameState, isRevealing]);

      useEffect( ()=>{
      if(!error) return
      
      const timer = setTimeout(()=> setError(""),2000)
      return clearTimeout(timer)
    },[error])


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
    currentAttempt,
  };
};
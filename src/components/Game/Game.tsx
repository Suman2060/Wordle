import { useWordle } from "../../hooks/useWordle";
import { GameState } from "../../types/games";
import Board from "../Board/Board";
import Keyboard from "../Keyboard/Keyboard";
import { useCallback } from "react";

export default function GameComponent() {
  const {
    guesses,
    currentGuess,
    gameState,
    error,
    addLetter,
    removeLetter,
    submitGuess,
    newGame,
    targetWord,
    isRevealing,
    currentAttempt,
  } = useWordle();

  // BUG FIX: wrap handleKeyPress in useCallback so Keyboard's useEffect
  // gets a stable reference and doesn't re-register on every render
  const handleKeyPress = useCallback((key: string) => {
    if (gameState !== GameState.PLAYING) return;

    if (key === "ENTER") {
      submitGuess();
    } else if (key === "BACKSPACE") {
      removeLetter();
    } else if (key.match(/^[A-Z]$/)) {
      addLetter(key);
    }
  }, [gameState, submitGuess, removeLetter, addLetter]);

  const getModalMessage = () => {
    switch (gameState) {
      case GameState.WIN:
        return " Congratulations! You guessed the word!";
      case GameState.LOSS:
        return ` Game Over! The word was: ${targetWord.toUpperCase()}`;
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8 px-4">
      {/* Header */}
      <header className="w-full max-w-lg flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold text-gray-800">Wordle</h1>
        <button
          onClick={newGame}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shadow hover:bg-blue-700 active:scale-95 transition"
        >
          New Game
        </button>
      </header>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="w-full max-w-lg mb-4 rounded-md bg-red-100 border border-red-300 text-red-700 px-4 py-2 text-center">
          {error}
        </div>
      )}

      {/* Win/Loss message */}
      {getModalMessage() && (
        <div className="w-full max-w-lg mb-4 rounded-md bg-blue-100 border border-blue-300 text-blue-800 px-4 py-3 text-center font-semibold">
          {getModalMessage()}
          <button
            onClick={newGame}
            className="ml-4 bg-blue-600 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-700 transition"
          >
            Play Again
          </button>
        </div>
      )}

      {/* Game Board */}
      <Board
        guesses={guesses}
        currentGuess={currentGuess}
        currentAttempt={currentAttempt}
        isRevealing={isRevealing}
      />

      {/* Keyboard */}
      <Keyboard onKeyPress={handleKeyPress} guesses={guesses} />
    </div>
  );
}
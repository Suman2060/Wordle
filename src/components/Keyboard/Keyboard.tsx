import React, { useEffect } from "react";
import { GAME_CONFIG } from "../../utils/constants";
import { GameGuess, TileState } from "../../types/games";

interface KeyboardProps {
  onKeyPress: (key: string) => void;
  guesses: GameGuess[];
}

const Keyboard = ({ onKeyPress, guesses }: KeyboardProps) => {
  // Returns the state of a key based on previous guesses
  // BUG FIX: was using guess.state (wrong) -> should be guess.states (correct)
  const getKeyState = (key: string): string => {
    let result = "unused";

    for (const guess of guesses) {
      for (let i = 0; i < guess.word.length; i++) {
        if (guess.word[i] === key.toLowerCase()) {
          const state = guess.states[i]; // FIX: was guess.state[keyIndex]
          // Prioritize: correct > present > absent
          if (state === TileState.CORRECT) {
            return "correct"; // best possible — stop searching
          } else if (state === TileState.PRESENT) {
            result = "present";
          } else if (state === TileState.ABSENT && result === "unused") {
            result = "absent";
          }
        }
      }
    }

    return result;
  };

  const getKeyColor = (key: string): string => {
    switch (getKeyState(key)) {
      case "correct":
        return "bg-green-600 text-white";
      case "present":
        return "bg-yellow-500 text-white";
      case "absent":
        return "bg-gray-600 text-white";
      default:
        return "bg-gray-300 text-black hover:bg-gray-400";
    }
  };

  const handlePhysicalKeyPress = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();

    if (key === "enter") {
      onKeyPress("ENTER");
    } else if (key === "backspace") {
      onKeyPress("BACKSPACE");
    } else if (/^[a-z]$/.test(key)) {
      onKeyPress(key.toUpperCase());
    }
  };

  // BUG FIX: dependency array was empty [], so onKeyPress was stale
  // We must re-register whenever handlePhysicalKeyPress changes
  useEffect(() => {
    window.addEventListener("keydown", handlePhysicalKeyPress);
    return () => {
      window.removeEventListener("keydown", handlePhysicalKeyPress);
    };
  }, [onKeyPress]); // depend on onKeyPress so it stays fresh

  return (
    <div className="flex flex-col gap-2 mt-4 select-none">
      {GAME_CONFIG.KEYBOARD_ROWS.map((row, rowIndex) => (
        // BUG FIX: key must be on the outer element, not as a prop alongside className
        <div key={rowIndex} className="flex justify-center gap-1">
          {row.map((key, i) => (
            <button
              key={i}
              onClick={() => onKeyPress(key)}
              className={`
                ${key === "ENTER" || key === "BACKSPACE" ? "w-20" : "w-10"}
                h-14
                rounded-md
                font-bold
                text-sm
                transition-colors
                duration-200
                active:scale-95
                ${getKeyColor(key)}
              `}
            >
              {key === "BACKSPACE" ? "⌫" : key}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};

export default Keyboard;
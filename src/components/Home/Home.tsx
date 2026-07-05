import React from "react";

interface HomeProps {
  onStartGame: () => void;
}

export default function Home({ onStartGame }: HomeProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white-900 px-4">
      <div className="w-full max-w-md rounded-2xl bg-blue-600 p-8 shadow-2xl text-center">
        <h1 className="mb-4 text-5xl font-extrabold text-white tracking-wide">
          Wordle@
        </h1>

        <p className="mb-8 text-lg text-gray-300">
          Get 6 chances to guess a{" "}
          <span className="font-bold text-Black-400">
            5-letter
          </span>{" "}
          word.
        </p>

        <button
          onClick={onStartGame}
          className="w-full rounded-lg bg-red-500 px-6 py-3 text-lg font-semibold text-white transition duration-200 hover:bg-green-700 active:scale-95"
        >
          Play New Game
        </button>
      </div>
    </div>
  );
}
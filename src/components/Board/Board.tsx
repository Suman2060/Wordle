import Tile from "../Tile/Tile";
import { GAME_CONFIG, FLIP_ANIMATION_DELAY } from "../../utils/constants";
import { GameGuess, TileState } from "../../types/games";
import { JSX } from "react/jsx-runtime";


interface BoardProps {
    guesses: GameGuess[];
    currentGuess: string;
    currentAttempt: number;
    isRevealing: boolean
}

export default function Board({
    guesses,
    currentGuess,
    currentAttempt,
    isRevealing
}: BoardProps) {
    const createRow = (guess: GameGuess | string, isCurrentRow: boolean, rowIndex: number) => {
        const tiles: JSX.Element[] = [];
        const maxLength = GAME_CONFIG.WORD_LENGTH

        for (let i = 0; i < maxLength; i++) {
            let letter = '';
            let state = TileState.EMPTY;
            //NOTE : This whether it is returning a string or else.
            if (typeof guess === 'string') {
                letter = guess[i] || '';
                state = letter ? TileState.FILLED : TileState.EMPTY;
            } else {
                letter = guess.word[i] || '';
                state = guess.states[i] || TileState.EMPTY
            }

            tiles.push(
                <Tile
                    key={`${rowIndex}-${i}`}
                    letter={letter}
                    state={state}
                    delay={isRevealing && isCurrentRow ? i * FLIP_ANIMATION_DELAY : 0}
                    isRevealing={isRevealing && rowIndex === currentAttempt}
                />
            );
        }

        return (
            <div key={rowIndex}
                className="flex justify-center gap-2">
                {tiles}
            </div>
        )
    };

    const renderBoard = (): JSX.Element[] => {
        const rows: JSX.Element[] = [];

        for (let rowIndex = 0; rowIndex < GAME_CONFIG.MAX_ATTEMPTS; rowIndex++) {
            if (rowIndex < guesses.length) {
                // This row is a completed gu   
                rows.push(createRow(guesses[rowIndex], false, rowIndex));
            } else if (rowIndex === guesses.length) {
                // This row is where the user is currently typing
                rows.push(createRow(currentGuess, true, rowIndex));
            } else {
                // This row is empty (not reached yet)
                rows.push(createRow('', false, rowIndex));
            }
        }

        return rows;
    };

    return (
        <div className="flex flex-col items-center gap-2">
            {renderBoard()}
        </div>
    )

}
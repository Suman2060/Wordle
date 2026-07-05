export interface GameGuess {
    word: string;
    states: TileState[];
}


export interface KeyboardKey {
    key: string;
    state: KeyState;
}

export enum TileState {
    EMPTY = "empty",
    FILLED = "filled",
    CORRECT = "correct",
    PRESENT = "present",
    ABSENT = "absent",
}

export enum GameState {
    PLAYING = "playing",
    WIN = "win",
    LOSS = "loss",
}

export enum KeyState {
    UNUSED = "unused",
    CORRECT = "correct",
    PRESENT = "present",
    ABSENT = "absent",  // Fixed typo: ABSENt -> ABSENT
}

// Renamed from SalesData to GameConfig (correct name)
export interface GameConfig {
    WORD_LENGTH: number;
    KEY_ATTEMPTS: number;
    MAX_ATTEMPTS: number;
    KEYBOARD_ROWS: string[][];
}

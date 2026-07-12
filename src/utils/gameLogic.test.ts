import { checkGuess } from './gameLogic';
import { TileState } from '../types/games';

describe('checkGuess', () => {
  it('marks correct, present, and absent letters in a single pass', () => {
    expect(checkGuess('apple', 'apply')).toEqual([
      TileState.CORRECT,
      TileState.CORRECT,
      TileState.CORRECT,
      TileState.CORRECT,
      TileState.ABSENT,
    ]);
  });
});

import classNames from "classnames";
import { TileState } from "../../types/games";
import styles from "./Tile.module.css";
interface TileProps {
  letter: string;
  state: TileState;
  delay?: number;
  isRevealing?: boolean;
}

export default function Tile({
  letter,
  state,
  delay = 0,
  isRevealing = false,
}: TileProps) {
  const tileClasses = classNames(
    "w-14 h-14 flex items-center justify-center border-2 text-2xl font-bold uppercase",
    {
      "bg-green-500 border-green-500 text-white": state === TileState.CORRECT,
      "bg-yellow-500 border-yellow-500 text-white": state === TileState.PRESENT,
      "bg-gray-500 border-gray-500 text-white": state === TileState.ABSENT,
      "bg-white border-gray-300": state === TileState.EMPTY,
      "bg-white border-gray-500": state === TileState.FILLED,

      [styles.revealing]: isRevealing,
    },
  );

  return <div className={tileClasses}
    style={{
      animationDelay: `${delay}ms`,
    }}
  >
    {letter.toUpperCase()}
  </div>;
}

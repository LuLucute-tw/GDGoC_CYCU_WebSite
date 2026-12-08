interface Props { left: string; right: string }

export function GameTopBar({ left, right }: Props) {
  return <div className="game-topbar"><span>{left}</span><span>{right}</span></div>;
}

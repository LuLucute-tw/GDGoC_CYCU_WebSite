import { useSmoothAnchorNavigation } from "../../../hooks/useSmoothAnchorNavigation";

import { ClubLogo } from "../../../components/ui/ClubLogo";
import { Button } from "../../../components/ui/Button";

const navItems = [
  ["關於我們", "about"], ["幹部成員", "members"], ["活動", "activities"], ["社課", "courses"], ["行事曆", "calendar"], ["未來展望", "vision"],
] as const;

export function SiteHeader({ onPlay }: { onPlay: () => void }) {
  const navigate = useSmoothAnchorNavigation();
  return <header className="club-header"><a className="club-brand" href="#top" aria-label="回到首頁"><ClubLogo className="club-brand__mark" /><span>GDG on Campus<small>CYCU</small></span></a><nav aria-label="社團網站導覽">{navItems.map(([label, id]) => <a href={`#${id}`} key={id} onClick={event => navigate(event, id)}>{label}</a>)}</nav><Button className="header-game-button" onClick={onPlay}>PLAY GAME <span>↗</span></Button></header>;
}

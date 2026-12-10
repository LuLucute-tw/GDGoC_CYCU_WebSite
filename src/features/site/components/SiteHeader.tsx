import { useSmoothAnchorNavigation } from "../../../hooks/useSmoothAnchorNavigation";

import { ClubLogo } from "../../../components/ui/ClubLogo";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../i18n/useI18n";

const navItems = ["about", "members", "activities", "courses", "calendar", "vision"] as const;

export function SiteHeader({ onPlay }: { onPlay: () => void }) {
  const navigate = useSmoothAnchorNavigation();
  const { messages } = useI18n();
  return <header className="club-header"><a className="club-brand" href="#top" aria-label={messages.header.home}><ClubLogo className="club-brand__mark" /><span>GDG on Campus<small>CYCU</small></span></a><nav aria-label={messages.header.nav}>{navItems.map(id => <a href={`#${id}`} key={id} onClick={event => navigate(event, id)}>{messages.header[id]}</a>)}</nav><Button className="header-game-button" onClick={onPlay}>PLAY GAME <span>↗</span></Button></header>;
}

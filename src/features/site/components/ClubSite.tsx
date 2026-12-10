import { AboutSection } from "./AboutSection";
import { ActivitiesSection } from "./ActivitiesSection";
import { CalendarSection } from "./CalendarSection";
import { ClubHero } from "./ClubHero";
import { CoursesSection } from "./CoursesSection";
import { MembersSection } from "./MembersSection";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { VisionSection } from "./VisionSection";
import { ClubContentContext } from "../ClubContentContext";
import { parseClubContent } from "../../../data/content-loader";
import { useJsonResource } from "../../../hooks/useJsonResource";
import { ContentLoadingState } from "../../../components/ui/ContentLoadingState";
import { useContext, useEffect, useEffectEvent } from "react";
import { AudioUIContext } from "../../../audio/audio.types";
import { useI18n } from "../../../i18n/useI18n";

export function ClubSite({ onPlay, onReady }: { onPlay: () => void; onReady?: () => void }) {
  const audio = useContext(AudioUIContext);
  const { messages } = useI18n();
  const { data, error, retry } = useJsonResource("club.json", parseClubContent);
  const notifyReady = useEffectEvent(() => onReady?.());
  // A recoverable error screen must also be reachable after the boot overlay.
  useEffect(() => { if (data || error) notifyReady(); }, [data, error]);
  if (!data) return <ContentLoadingState label="GDG / CYCU" message={error ?? messages.loading.club} onRetry={error ? retry : undefined} />;
  return <ClubContentContext value={data}><div className="club-site" onClick={event => { if (event.target instanceof Element && event.target.closest("button, a")) audio?.play("click"); }} onPointerOver={event => { if (event.pointerType === "mouse" && event.target instanceof Element && event.target.matches("button, a")) audio?.play("hover"); }}><SiteHeader onPlay={onPlay} /><main><ClubHero onPlay={onPlay} /><AboutSection /><MembersSection /><ActivitiesSection /><CoursesSection /><CalendarSection /><VisionSection /></main><SiteFooter /></div></ClubContentContext>;
}

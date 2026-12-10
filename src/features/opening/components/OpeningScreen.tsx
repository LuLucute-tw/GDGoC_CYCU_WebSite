import { useCallback, useRef } from "react";
import { HudCorners } from "../../../components/layout/HudCorners";
import { TerminalWindow } from "../../../components/ui/TerminalWindow";
import { TypewriterText } from "../../../components/ui/TypewriterText";
import type { OpeningItem } from "../../../types/content.types";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../i18n/useI18n";

interface Props { item: OpeningItem; onNext: () => void; onSkip: () => void }

export function OpeningScreen({ item, onNext, onSkip }: Props) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const focusNext = useCallback(() => nextRef.current?.focus(), []);
  const { messages } = useI18n();
  return <div className="game-page opening-page linux-boot">
    <Button className="skip-button" onClick={onSkip}>SKIP ↗</Button>
    <HudCorners />
    <div className="opening-content">
      <div className="opening-label">{messages.game.openingLabel}</div>
      <div>
        {item.type === "terminal"
          ? <TerminalWindow label="root@gdgoc:~" lines={item.lines} large onDone={focusNext} />
          : <div className="dialogue-box">
            <div className="dialogue-speaker">{item.speaker}</div>
            <TypewriterText className="dialogue-text" text={item.text} />
          </div>}
        <Button ref={nextRef} className="continue-button" onClick={onNext}>CONTINUE</Button>
      </div>
    </div>
  </div>;
}

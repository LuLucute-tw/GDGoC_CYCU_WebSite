import { useState } from "react";
import { useClubContent } from "../ClubContentContext";
type Officer = { name: string; role: string };
import { SectionHeading } from "../../../components/layout/SectionHeading";
import { SiteSection } from "../../../components/layout/SiteSection";
import { Button } from "../../../components/ui/Button";

function OfficerCard({ officer, index }: { officer: Officer; index: number }) {
  return <article className="officer-card">
    <div className="officer-card__avatar">
      {officer.name.slice(-1)}
      <span>{String(index + 1).padStart(2, "0")}</span>
    </div>
    <div><p>{officer.role}</p><h3>{officer.name}</h3></div>
  </article>;
}

export function MembersSection() {
  const { currentOfficers, previousOfficers } = useClubContent();
  const [term, setTerm] = useState<"current" | "previous">("current");
  const officers = term === "current" ? currentOfficers : previousOfficers;
  return <SiteSection id="members" className="members-section">
    <div className="members-heading">
      <SectionHeading eyebrow="02 / TEAM" title="把社群運轉起來的人" description="每一場活動、每一堂社課與每一個專案，都來自不同角色的協作。" />
      <div className="term-switch" role="group" aria-label="選擇幹部屆別">
        <Button
          className={term === "current" ? "active" : ""}
          aria-pressed={term === "current"}
          onClick={() => setTerm("current")}
        >現任幹部</Button>
        <Button
          className={term === "previous" ? "active" : ""}
          aria-pressed={term === "previous"}
          onClick={() => setTerm("previous")}
        >歷屆幹部</Button>
      </div>
    </div>
    <div className="officer-grid" key={term}>
      {officers.map((officer, index) => <OfficerCard officer={officer} index={index} key={`${officer.role}-${officer.name}`} />)}
    </div>
  </SiteSection>;
}

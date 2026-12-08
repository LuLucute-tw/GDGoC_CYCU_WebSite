import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";

export function VisionSection() {
  const { socialLinks, profile } = useClubContent();
  return <SiteSection id="vision" className="vision-section" eyebrow="06 / NEXT" title="讓下一個人，能從我們的成果繼續前進。">
    <div className="vision-grid">
      <div className="vision-copy">
        <p>{profile.vision}</p>
        <div className="vision-points">
          <span>OPEN PROJECTS</span>
          <span>PEER LEARNING</span>
          <span>CROSS-CAMPUS</span>
        </div>
      </div>
      <div className="vision-terminal">
        <div className="vision-terminal__bar"><i /><i /><i /><span>community@cycu:~</span></div>
        <pre><code><span>$</span> whoami{"\n"}builder / learner / teammate{"\n\n"}<span>$</span> next --goal{"\n"}create → share → iterate_</code></pre>
      </div>
    </div>
    <div className="social-row">
      {socialLinks.map((link) => <a href={link.href} target="_blank" rel="noreferrer" key={link.label}>
        <span>{link.label}</span>
        <b>↗</b>
      </a>)}
    </div>
  </SiteSection>;
}

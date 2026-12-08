import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";

export function AboutSection() {
  const { profile } = useClubContent();
  return <SiteSection
    id="about"
    className="about-section"
    eyebrow="01 / ABOUT"
    title="技術不該是一個人的冒險。"
    description="我們相信最好的學習，發生在一起動手、一起踩坑，也一起把成果開放給更多人的過程裡。"
  >
    <div className="about-grid">
      <article className="about-manifesto">
        <span className="manifesto-quote">“</span>
        <p>{profile.intro}</p>
        <p>{profile.welcome}</p>
      </article>
      <div className="about-values">
        <article><span>01</span><div><h3>LEARN</h3><p>由基礎到實作，建立真正能帶走的技術能力。</p></div></article>
        <article><span>02</span><div><h3>BUILD</h3><p>把學到的知識放進專案，與夥伴共同完成作品。</p></div></article>
        <article><span>03</span><div><h3>SHARE</h3><p>擁抱開源文化，讓經驗、程式與想法持續流動。</p></div></article>
      </div>
    </div>
  </SiteSection>;
}

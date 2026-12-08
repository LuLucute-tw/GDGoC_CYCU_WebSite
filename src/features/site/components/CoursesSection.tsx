import type { CSSProperties } from "react";
import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";

export function CoursesSection() {
  const { courses } = useClubContent();
  return <SiteSection
    id="courses"
    className="courses-section"
    eyebrow="04 / COURSES"
    title="把好奇心變成實作能力"
    description="社課從觀念出發，以練習與作品收尾。你不需要先成為高手，只需要願意開始。"
  >
    <div className="course-grid">
      {courses.map((course, index) => <article
        className="course-card"
        key={course.code}
        style={{ "--course-index": index } as CSSProperties}
      >
        <div className="course-card__code">{course.code}</div>
        <div><h3>{course.title}</h3><p>{course.description}</p></div>
        <span className="course-card__number">0{index + 1}</span>
      </article>)}
    </div>
  </SiteSection>;
}

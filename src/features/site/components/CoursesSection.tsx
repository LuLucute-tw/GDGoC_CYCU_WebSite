import type { CSSProperties } from "react";
import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";
import { useI18n } from "../../../i18n/useI18n";

export function CoursesSection() {
  const { courses } = useClubContent();
  const { messages } = useI18n();
  return <SiteSection
    id="courses"
    className="courses-section"
    eyebrow="04 / COURSES"
    title={messages.courses.title}
    description={messages.courses.description}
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

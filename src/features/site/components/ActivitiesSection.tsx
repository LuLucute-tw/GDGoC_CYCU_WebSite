import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";

export function ActivitiesSection() {
  const { activities, activityRecap } = useClubContent();
  return <SiteSection
    id="activities"
    className="activities-section"
    eyebrow="03 / EVENTS"
    title="不只聽課，更要一起發生"
    description="從社群聚會、趣味互動到真實專案，每次活動都是認識夥伴與交換想法的入口。"
  >
    <div className="activity-list">
      {activities.map((activity) => <article className="activity-card" key={activity.index}>
        <div className="activity-card__index">{activity.index}</div>
        <div className="activity-card__date">{activity.date}</div>
        <div className="activity-card__body">
          <span>{activity.tag}</span>
          <h3>{activity.title}</h3>
          <p>{activity.description}</p>
        </div>
        <div className="activity-card__arrow">↗</div>
      </article>)}
    </div>
    {activityRecap && <figure className="activity-recap">
      <img
        src={`${import.meta.env.BASE_URL}${activityRecap.image}`}
        alt={activityRecap.alt}
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        <span>{activityRecap.label}</span>
        <h3>{activityRecap.title}</h3>
        <p>{activityRecap.description}</p>
      </figcaption>
    </figure>}
  </SiteSection>;
}

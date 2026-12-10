import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";
import { useI18n } from "../../../i18n/useI18n";

export function ActivitiesSection() {
  const { activities, activityRecap } = useClubContent();
  const { messages } = useI18n();
  return <SiteSection
    id="activities"
    className="activities-section"
    eyebrow="03 / EVENTS"
    title={messages.activities.title}
    description={messages.activities.description}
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

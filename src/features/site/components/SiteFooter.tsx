import { useI18n } from "../../../i18n/useI18n";

export function SiteFooter() {
  const { messages } = useI18n();
  return <footer className="club-footer">
    <div className="club-shell">
      <div><strong>GDG on Campus CYCU</strong><span>{messages.footer.clubName}</span></div>
      <p>© {new Date().getFullYear()} · BUILT OPENLY, GROWN TOGETHER.</p>
    </div>
  </footer>;
}

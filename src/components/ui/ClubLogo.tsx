export function ClubLogo({ className = "" }: { className?: string }) {
  return <img className={`club-logo ${className}`} src={`${import.meta.env.BASE_URL}images/gdgoc-logo.png`} alt="" aria-hidden="true" width={425} height={244} />;
}

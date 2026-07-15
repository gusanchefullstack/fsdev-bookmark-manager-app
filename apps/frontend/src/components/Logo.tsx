import { useTheme } from "../context/ThemeContext";

export function Logo({ className }: { className?: string }) {
  const { theme } = useTheme();
  const src = theme === "dark" ? "/assets/images/logo-dark-theme.svg" : "/assets/images/logo-light-theme.svg";
  return <img className={className} src={src} alt="Bookmark Manager" />;
}

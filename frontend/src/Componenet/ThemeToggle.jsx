import { Sun, Moon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useThemeMode } from "../theme/ThemeContext";
import "./ThemeToggle.css";

export default function ThemeToggle() {
  const { mode, toggle } = useThemeMode();
  const { t } = useTranslation();
  const isLight = mode === "light";
  const label = isLight
    ? t("switchToDark", "Switch to dark mode")
    : t("switchToLight", "Switch to light mode");

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={label}
      title={label}
      className="theme-toggle"
      data-mode={mode}
      onClick={toggle}
    >
      <span className="tt-track" aria-hidden="true">
        {/* الأيقونات الباهتة في الخلفية: بتوضح إيه اللي هيحصل بعد الضغط */}
        <Moon className="tt-hint" size={14} />
        <Sun className="tt-hint" size={14} />
        <span className="tt-knob">
          <Moon className="tt-k tt-k-moon" size={15} fill="currentColor" />
          <Sun className="tt-k tt-k-sun" size={15} fill="currentColor" />
        </span>
      </span>
    </button>
  );
}

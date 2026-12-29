import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { LANGUAGES } from "@/i18n";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { t, i18n } = useTranslation();

  return (
    <label className={`flex items-center gap-1 ${className}`} title={t("common.language")}>
      <Languages className="w-4 h-4 text-gray-600 dark:text-gray-300" />
      <select
        aria-label={t("common.language")}
        value={i18n.resolvedLanguage}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="h-9 rounded-md border px-2 text-sm bg-transparent dark:bg-slate-950"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

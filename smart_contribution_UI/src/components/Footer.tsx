import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="py-4 text-center text-sm text-muted-foreground border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      {t("footer.rights", { year: new Date().getFullYear() })}
    </footer>
  );
}

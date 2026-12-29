import i18n from "./index";

// Always use Latin digits so displayed numbers match what users type in inputs.
const locale = () => `${i18n.resolvedLanguage || "en"}-IN-u-nu-latn`;

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat(locale(), { style: "currency", currency: "INR" }).format(amount);

export const formatNumber = (value: number) =>
  new Intl.NumberFormat(locale()).format(value);

// Accepts "YYYY-MM-DD" (date input value) or a full ISO timestamp.
export const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  return new Intl.DateTimeFormat(locale(), { dateStyle: "medium" }).format(date);
};

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat(locale(), { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value)
  );

export const formatRelative = (value: number, unit: Intl.RelativeTimeFormatUnit) =>
  new Intl.RelativeTimeFormat(locale(), { numeric: "auto" }).format(value, unit);

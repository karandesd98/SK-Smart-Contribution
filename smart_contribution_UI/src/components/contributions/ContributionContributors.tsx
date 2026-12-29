import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type Contribution from "@/models/Contribution";
import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";
import { getContributionById, setContributionContributors } from "@/services/ContributionService";
import { createContributor, getContributors } from "@/services/ContributorService";
import ContributorForm from "@/components/contributors/ContributorForm";
import { formatCurrency, formatDate } from "@/i18n/format";

type Filter = "ALL" | "SELECTED" | "UNSELECTED";

export default function ContributionContributors() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  // null = loading, undefined = not found
  const [item, setItem] = useState<Contribution | null | undefined>(null);
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([getContributionById(id), getContributors()])
      .then(([c, list]) => {
        setItem(c);
        setContributors(list);
        if (c) setSelected(new Set(c.contributorIds));
      })
      .catch(() => setItem(undefined));
  }, [id]);

  // Return to whichever page opened this one (list or details); "default" means it was opened directly by URL.
  const goBack = () =>
    location.key === "default" ? navigate(`/dashboard/contributions/${id}`) : navigate(-1);

  const back = (
    <Button variant="outline" size="sm" onClick={() => goBack()}>
      <ArrowLeft className="w-4 h-4 mr-1" /> {t("common.back")}
    </Button>
  );

  if (item === undefined)
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-4">
        {back}
        <p>{t("contribution.notFound")}</p>
      </div>
    );

  if (!item) return <div className="p-6">{t("common.loading")}</div>;

  const query = search.trim().toLowerCase();
  const visible = contributors.filter((c) => {
    if (filter === "SELECTED" && !selected.has(c.id)) return false;
    if (filter === "UNSELECTED" && selected.has(c.id)) return false;
    return (
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone.includes(query)
    );
  });
  const visibleSelected = visible.filter((c) => selected.has(c.id)).length;
  const allVisibleSelected = visible.length > 0 && visibleSelected === visible.length;

  const toggle = (cid: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(cid)) next.delete(cid);
      else next.add(cid);
      return next;
    });

  // Applies only to the rows currently shown, so it works together with search/filter.
  const toggleAllVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      visible.forEach((c) => (allVisibleSelected ? next.delete(c.id) : next.add(c.id)));
      return next;
    });

  const handleAddContributor = async (data: ContributorInput) => {
    const created = await createContributor(data);
    toast.success(t("contributor.added"));
    setContributors((prev) => [...prev, created]);
    setSelected((prev) => new Set(prev).add(created.id));
    setAddOpen(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Drop ids of contributors that were deleted since they were assigned.
      const existing = new Set(contributors.map((c) => c.id));
      await setContributionContributors(item.id, [...selected].filter((cid) => existing.has(cid)));
      toast.success(t("contribution.contributorsSaved"));
      goBack();
    } finally {
      setSaving(false);
    }
  };

  const summary: [string, string][] = [
    [t("contribution.minAmount"), formatCurrency(item.minAmount)],
    [t("contribution.collectionMode"), t(`collectionMode.${item.collectionMode}`)],
    [t("contribution.startDate"), formatDate(item.startDate)],
    [t("contribution.endDate"), formatDate(item.endDate)],
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-4">
      {back}

      <div className="bg-white dark:bg-slate-800 rounded-lg border p-6">
        <h1 className="text-2xl font-bold">{item.title}</h1>
        {item.description && (
          <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{item.description}</p>
        )}
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
          {summary.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border">
        <div className="p-4 flex flex-wrap gap-2 items-center justify-between border-b">
          <h2 className="text-xl font-bold">{t("contribution.manageContributors")}</h2>
          <Button variant="outline" onClick={() => setAddOpen(true)}>
            <UserPlus className="w-4 h-4 mr-1" /> {t("contributor.add")}
          </Button>
        </div>

        <div className="p-4 flex flex-wrap gap-2">
          <Input
            className="flex-1 min-w-[200px]"
            placeholder={t("contribution.searchContributors")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label={t("contribution.show")}
            className="h-9 rounded-md border px-3 text-sm bg-transparent"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
          >
            <option value="ALL">{t("contribution.showAll")}</option>
            <option value="SELECTED">{t("contribution.showSelected")}</option>
            <option value="UNSELECTED">{t("contribution.showUnselected")}</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-900 text-left">
              <tr>
                <th className="p-3 w-10">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    aria-label={t("contribution.selectAll")}
                    title={t("contribution.selectAll")}
                    disabled={visible.length === 0}
                    checked={allVisibleSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = visibleSelected > 0 && !allVisibleSelected;
                    }}
                    onChange={toggleAllVisible}
                  />
                </th>
                <th className="p-3">#</th>
                <th className="p-3">{t("contributor.name")}</th>
                <th className="p-3">{t("contributor.phone")}</th>
                <th className="p-3">{t("contributor.email")}</th>
                <th className="p-3">{t("contributor.address")}</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted-foreground">
                    {contributors.length === 0
                      ? t("contribution.noContributorsYet")
                      : t("contribution.noMatchingContributors")}
                  </td>
                </tr>
              ) : (
                visible.map((c, i) => (
                  <tr
                    key={c.id}
                    className={`border-t cursor-pointer ${
                      selected.has(c.id) ? "bg-blue-50 dark:bg-slate-700" : "hover:bg-gray-50 dark:hover:bg-slate-700"
                    }`}
                    onClick={() => toggle(c.id)}
                  >
                    <td className="p-3">
                      <input
                        type="checkbox"
                        className="w-4 h-4"
                        aria-label={c.name}
                        checked={selected.has(c.id)}
                        onChange={() => toggle(c.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                    <td className="p-3">{i + 1}</td>
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3">{c.phone || "-"}</td>
                    <td className="p-3">{c.email || "-"}</td>
                    <td className="p-3 max-w-xs truncate" title={c.address}>{c.address || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white dark:bg-slate-800 border rounded-lg p-4 flex items-center justify-between shadow-md">
        <span className="text-sm font-medium">
          {t("contribution.selectedCount", { count: selected.size })}
        </span>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => goBack()}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {t("common.save")}
          </Button>
        </div>
      </div>

      {addOpen && (
        <ContributorForm open={addOpen} onClose={() => setAddOpen(false)} onSubmit={handleAddContributor} />
      )}
    </div>
  );
}

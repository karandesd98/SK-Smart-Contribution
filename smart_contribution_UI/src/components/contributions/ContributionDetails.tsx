import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { ArrowLeft, Pencil, Trash2, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";
import type Contributor from "@/models/Contributor";
import { getContributors } from "@/services/ContributorService";
import {
  deleteContribution,
  getContributionById,
  updateContribution,
} from "@/services/ContributionService";
import ContributionForm from "./ContributionForm";
import { formatCurrency, formatDate, formatDateTime } from "@/i18n/format";

export default function ContributionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  // null = loading, undefined = not found
  const [item, setItem] = useState<Contribution | null | undefined>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [allContributors, setAllContributors] = useState<Contributor[]>([]);

  useEffect(() => {
    if (id) getContributionById(id).then(setItem).catch(() => setItem(undefined));
    getContributors().then(setAllContributors).catch(() => {});
  }, [id]);


  const handleUpdate = async (data: ContributionInput) => {
    if (!item) return;
    setItem(await updateContribution(item.id, data));
    setEditOpen(false);
    toast.success(t("contribution.updated"));
  };

  const handleDelete = async () => {
    if (!item || !window.confirm(t("contribution.deleteConfirm", { name: item.title }))) return;
    await deleteContribution(item.id);
    toast.success(t("contribution.deleted"));
    navigate("/dashboard/contributions");
  };

  const back = (
    <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/contributions")}>
      <ArrowLeft className="w-4 h-4 mr-1" /> {t("common.back")}
    </Button>
  );

  if (item === undefined)
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        {back}
        <p>{t("contribution.notFound")}</p>
      </div>
    );

  if (!item) return <div className="p-6">{t("common.loading")}</div>;

  const assigned = allContributors.filter((c) => item.contributorIds.includes(c.id));

  const totalExpected = item.minAmount * assigned.length;
  // Payments are not recorded yet, so nothing has been received.
  const totalReceived = 0;
  const pending = Math.max(totalExpected - totalReceived, 0);

  const totals = [
    {
      label: t("contribution.totalExpected"),
      value: totalExpected,
      hint: t("contribution.expectedHint", {
        amount: formatCurrency(item.minAmount),
        count: assigned.length,
      }),
      color: "border-blue-200 bg-blue-50 text-blue-700",
    },
    {
      label: t("contribution.totalReceived"),
      value: totalReceived,
      color: "border-green-200 bg-green-50 text-green-700",
    },
    {
      label: t("contribution.pendingAmount"),
      value: pending,
      color: "border-orange-200 bg-orange-50 text-orange-700",
    },
  ];

  const rows: [string, string][] = [
    [t("contribution.title"), item.title],
    [t("contribution.description"), item.description || "-"],
    [t("contribution.minAmount"), formatCurrency(item.minAmount)],
    [t("contribution.startDate"), formatDate(item.startDate)],
    [t("contribution.endDate"), formatDate(item.endDate)],
    [t("contribution.collectionMode"), t(`collectionMode.${item.collectionMode}`)],
    [t("common.createdAt"), formatDateTime(item.createdAt)],
  ];

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <div className="flex justify-between items-center">
        {back}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="w-4 h-4 mr-1" /> {t("common.edit")}
          </Button>
          <Button size="sm" variant="outline" className="text-red-600" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-1" /> {t("common.delete")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {totals.map((s) => (
          <div key={s.label} className={`rounded-lg border p-4 ${s.color}`}>
            <p className="text-sm font-medium">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(s.value)}</p>
            {s.hint && <p className="text-xs mt-1 opacity-80">{s.hint}</p>}
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border p-6">
        <h1 className="text-2xl font-bold mb-4">{t("contribution.details")}</h1>
        <dl className="divide-y">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-3 py-2 text-sm">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="col-span-2 whitespace-pre-wrap">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {t("contribution.contributors")} ({assigned.length})
          </h2>
          <Button size="sm" onClick={() => navigate(`/dashboard/contributions/${item.id}/contributors`)}>
            <Users className="w-4 h-4 mr-1" /> {t("contribution.manageContributors")}
          </Button>
        </div>
        {assigned.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("contribution.noContributorsAssigned")}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr>
                <th className="py-2">#</th>
                <th className="py-2">{t("contributor.name")}</th>
                <th className="py-2">{t("contributor.phone")}</th>
                <th className="py-2">{t("contributor.email")}</th>
              </tr>
            </thead>
            <tbody>
              {assigned.map((c, i) => (
                <tr key={c.id} className="border-t">
                  <td className="py-2">{i + 1}</td>
                  <td className="py-2 font-medium">{c.name}</td>
                  <td className="py-2">{c.phone || "-"}</td>
                  <td className="py-2">{c.email || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editOpen && (
        <ContributionForm
          open={editOpen}
          initial={item}
          onClose={() => setEditOpen(false)}
          onSubmit={handleUpdate}
        />
      )}

    </div>
  );
}

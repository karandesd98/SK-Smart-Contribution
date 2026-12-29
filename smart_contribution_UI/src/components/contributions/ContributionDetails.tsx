import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";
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

  useEffect(() => {
    if (id) getContributionById(id).then(setItem);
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

  const rows: [string, string][] = [
    [t("contribution.title"), item.title],
    [t("contribution.description"), item.description || "-"],
    [t("contribution.amount"), formatCurrency(item.amount)],
    [t("contribution.startDate"), formatDate(item.startDate)],
    [t("contribution.endDate"), formatDate(item.endDate)],
    [t("common.status"), t(`status.${item.status}`)],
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

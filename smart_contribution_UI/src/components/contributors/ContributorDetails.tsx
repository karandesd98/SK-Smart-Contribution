import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";
import {
  deleteContributor,
  getContributorById,
  updateContributor,
} from "@/services/ContributorService";
import ContributorForm from "./ContributorForm";
import { formatDate, formatDateTime } from "@/i18n/format";

export default function ContributorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  // null = loading, undefined = not found
  const [item, setItem] = useState<Contributor | null | undefined>(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (id) getContributorById(id).then(setItem);
  }, [id]);

  const handleUpdate = async (data: ContributorInput) => {
    if (!item) return;
    setItem(await updateContributor(item.id, data));
    setEditOpen(false);
    toast.success(t("contributor.updated"));
  };

  const handleDelete = async () => {
    if (!item || !window.confirm(t("contributor.deleteConfirm", { name: item.name }))) return;
    await deleteContributor(item.id);
    toast.success(t("contributor.deleted"));
    navigate("/dashboard/contributors");
  };

  const back = (
    <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/contributors")}>
      <ArrowLeft className="w-4 h-4 mr-1" /> {t("common.back")}
    </Button>
  );

  if (item === undefined)
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        {back}
        <p>{t("contributor.notFound")}</p>
      </div>
    );

  if (!item) return <div className="p-6">{t("common.loading")}</div>;

  const rows: [string, string][] = [
    [t("contributor.name"), item.name],
    [t("contributor.email"), item.email],
    [t("contributor.phone"), item.phone || "-"],
    [t("contributor.address"), item.address || "-"],
    [t("contributor.joinedDate"), formatDate(item.joinedDate)],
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
        <h1 className="text-2xl font-bold mb-4">{t("contributor.details")}</h1>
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
        <ContributorForm
          open={editOpen}
          initial={item}
          onClose={() => setEditOpen(false)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}

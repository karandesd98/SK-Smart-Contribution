import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";
import {
  createContributor,
  deleteContributor,
  getContributors,
  updateContributor,
} from "@/services/ContributorService";
import ContributorForm from "./ContributorForm";
import { formatDate } from "@/i18n/format";

export default function ContributorList() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [items, setItems] = useState<Contributor[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contributor | null>(null);

  const load = async () => setItems(await getContributors());

  useEffect(() => {
    getContributors().then(setItems);
  }, []);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (c: Contributor) => {
    setEditing(c);
    setFormOpen(true);
  };

  const handleSubmit = async (data: ContributorInput) => {
    if (editing) {
      await updateContributor(editing.id, data);
      toast.success(t("contributor.updated"));
    } else {
      await createContributor(data);
      toast.success(t("contributor.added"));
    }
    setFormOpen(false);
    load();
  };

  const handleDelete = async (c: Contributor) => {
    if (!window.confirm(t("contributor.deleteConfirm", { name: c.name }))) return;
    await deleteContributor(c.id);
    toast.success(t("contributor.deleted"));
    load();
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{t("contributor.listTitle")}</h1>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-1" /> {t("contributor.add")}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-slate-900 text-left">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">{t("contributor.name")}</th>
              <th className="p-3">{t("contributor.email")}</th>
              <th className="p-3">{t("contributor.phone")}</th>
              <th className="p-3">{t("contributor.joinedDate")}</th>
              <th className="p-3">{t("common.status")}</th>
              <th className="p-3 text-right">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  {t("contributor.empty")}
                </td>
              </tr>
            ) : (
              items.map((c, i) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3">{c.email}</td>
                  <td className="p-3">{c.phone || "-"}</td>
                  <td className="p-3">{formatDate(c.joinedDate)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        c.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {t(`status.${c.status}`)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        title={t("common.viewDetails")}
                        onClick={() => navigate(`/dashboard/contributors/${c.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" title={t("common.edit")} onClick={() => openEdit(c)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        title={t("common.delete")}
                        className="text-red-600"
                        onClick={() => handleDelete(c)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <ContributorForm
          open={formOpen}
          initial={editing}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

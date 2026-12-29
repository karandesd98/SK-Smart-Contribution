import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";
import {
  createContribution,
  deleteContribution,
  getContributions,
  updateContribution,
} from "@/services/ContributionService";
import ContributionForm from "./ContributionForm";
import { formatCurrency, formatDate } from "@/i18n/format";

export default function ContributionList() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [items, setItems] = useState<Contribution[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contribution | null>(null);

  const load = async () => setItems(await getContributions());

  useEffect(() => {
    getContributions().then(setItems);
  }, []);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (c: Contribution) => {
    setEditing(c);
    setFormOpen(true);
  };

  const handleSubmit = async (data: ContributionInput) => {
    if (editing) {
      await updateContribution(editing.id, data);
      toast.success(t("contribution.updated"));
    } else {
      await createContribution(data);
      toast.success(t("contribution.added"));
    }
    setFormOpen(false);
    load();
  };

  const handleDelete = async (c: Contribution) => {
    if (!window.confirm(t("contribution.deleteConfirm", { name: c.title }))) return;
    await deleteContribution(c.id);
    toast.success(t("contribution.deleted"));
    load();
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{t("contribution.listTitle")}</h1>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-1" /> {t("contribution.add")}
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-slate-900 text-left">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">{t("contribution.title")}</th>
              <th className="p-3">{t("contribution.amount")}</th>
              <th className="p-3">{t("contribution.startDate")}</th>
              <th className="p-3">{t("contribution.endDate")}</th>
              <th className="p-3">{t("common.status")}</th>
              <th className="p-3 text-right">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  {t("contribution.empty")}
                </td>
              </tr>
            ) : (
              items.map((c, i) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3 font-medium">{c.title}</td>
                  <td className="p-3">{formatCurrency(c.amount)}</td>
                  <td className="p-3">{formatDate(c.startDate)}</td>
                  <td className="p-3">{formatDate(c.endDate)}</td>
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
                        onClick={() => navigate(`/dashboard/contributions/${c.id}`)}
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
        <ContributionForm
          open={formOpen}
          initial={editing}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

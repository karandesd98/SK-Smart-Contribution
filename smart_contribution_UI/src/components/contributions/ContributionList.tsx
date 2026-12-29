import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { ChevronDown, Eye, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

  const [loading, setLoading] = useState(true);

  const load = async () => setItems(await getContributions());

  // Errors are already toasted by the API client interceptor.
  useEffect(() => {
    getContributions()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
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
      const created = await createContribution(data);
      toast.success(t("contribution.added"));
      navigate(`/dashboard/contributions/${created.id}/contributors`);
      return;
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
              <th className="p-3">{t("contribution.minAmount")}</th>
              <th className="p-3">{t("contribution.startDate")}</th>
              <th className="p-3">{t("contribution.endDate")}</th>
              <th className="p-3">{t("contribution.collectionMode")}</th>
              <th className="p-3">{t("contribution.contributors")}</th>
              <th className="p-3 text-right">{t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-6 text-center text-muted-foreground">
                  {loading ? t("common.loading") : t("contribution.empty")}
                </td>
              </tr>
            ) : (
              items.map((c, i) => (
                <tr key={c.id} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3 font-medium">{c.title}</td>
                  <td className="p-3">{formatCurrency(c.minAmount)}</td>
                  <td className="p-3">{formatDate(c.startDate)}</td>
                  <td className="p-3">{formatDate(c.endDate)}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700">
                      {t(`collectionMode.${c.collectionMode}`)}
                    </span>
                  </td>
                  <td className="p-3">{c.contributorIds.length}</td>
                  <td className="p-3 text-right">
                    {/* modal={false}: some items open dialogs; a modal menu would leave the page unclickable after they close */}
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline">
                          {t("common.actions")} <ChevronDown className="w-4 h-4 ml-1" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => navigate(`/dashboard/contributions/${c.id}/contributors`)}>
                          <Users /> {t("contribution.manageContributors")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => navigate(`/dashboard/contributions/${c.id}`)}>
                          <Eye /> {t("common.viewDetails")}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => openEdit(c)}>
                          <Pencil /> {t("common.edit")}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={() => handleDelete(c)}>
                          <Trash2 /> {t("common.delete")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

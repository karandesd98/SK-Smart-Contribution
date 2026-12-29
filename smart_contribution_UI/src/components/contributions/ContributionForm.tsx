import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type Contribution from "@/models/Contribution";
import type { ContributionInput } from "@/models/Contribution";

interface Props {
  open: boolean;
  initial?: Contribution | null;
  onClose: () => void;
  onSubmit: (data: ContributionInput) => void | Promise<void>;
}

const emptyForm: ContributionInput = {
  title: "",
  description: "",
  minAmount: 0,
  startDate: "",
  endDate: "",
  collectionMode: "BOTH",
};

function toForm(c?: Contribution | null): ContributionInput {
  if (!c) return emptyForm;
  return {
    title: c.title,
    description: c.description,
    minAmount: c.minAmount,
    startDate: c.startDate,
    endDate: c.endDate,
    collectionMode: c.collectionMode,
  };
}

export default function ContributionForm({ open, initial, onClose, onSubmit }: Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState<ContributionInput>(() => toForm(initial));

  const set = <K extends keyof ContributionInput>(key: K, value: ContributionInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? t("contribution.edit") : t("contribution.add")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="title">{t("contribution.title")}</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="description">{t("contribution.description")}</Label>
            <textarea
              id="description"
              rows={3}
              className="w-full rounded-md border px-3 py-2 text-sm bg-transparent"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="minAmount">{t("contribution.minAmount")}</Label>
              <Input
                id="minAmount"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.minAmount}
                onChange={(e) => set("minAmount", Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="collectionMode">{t("contribution.collectionMode")}</Label>
              <select
                id="collectionMode"
                className="w-full h-9 rounded-md border px-3 text-sm bg-transparent"
                value={form.collectionMode}
                onChange={(e) =>
                  set("collectionMode", e.target.value as ContributionInput["collectionMode"])
                }
              >
                <option value="BOTH">{t("collectionMode.BOTH")}</option>
                <option value="ONLINE">{t("collectionMode.ONLINE")}</option>
                <option value="OFFLINE">{t("collectionMode.OFFLINE")}</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="startDate">{t("contribution.startDate")}</Label>
              <Input
                id="startDate"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate">{t("contribution.endDate")}</Label>
              <Input
                id="endDate"
                type="date"
                min={form.startDate}
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{initial ? t("common.update") : t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

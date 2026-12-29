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
import type Contributor from "@/models/Contributor";
import type { ContributorInput } from "@/models/Contributor";

interface Props {
  open: boolean;
  initial?: Contributor | null;
  onClose: () => void;
  onSubmit: (data: ContributorInput) => void | Promise<void>;
}

const emptyForm: ContributorInput = {
  name: "",
  email: "",
  phone: "",
  address: "",
  joinedDate: "",
  status: "ACTIVE",
};

function toForm(c?: Contributor | null): ContributorInput {
  if (!c) return emptyForm;
  return {
    name: c.name,
    email: c.email,
    phone: c.phone,
    address: c.address,
    joinedDate: c.joinedDate,
    status: c.status,
  };
}

export default function ContributorForm({ open, initial, onClose, onSubmit }: Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState<ContributorInput>(() => toForm(initial));

  const set = <K extends keyof ContributorInput>(key: K, value: ContributorInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? t("contributor.edit") : t("contributor.add")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="name">{t("contributor.name")}</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="email">{t("contributor.email")}</Label>
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">{t("contributor.phone")}</Label>
              <Input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="joinedDate">{t("contributor.joinedDate")}</Label>
              <Input
                id="joinedDate"
                type="date"
                value={form.joinedDate}
                onChange={(e) => set("joinedDate", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="status">{t("common.status")}</Label>
              <select
                id="status"
                className="w-full h-9 rounded-md border px-3 text-sm bg-transparent"
                value={form.status}
                onChange={(e) => set("status", e.target.value as ContributorInput["status"])}
              >
                <option value="ACTIVE">{t("status.ACTIVE")}</option>
                <option value="INACTIVE">{t("status.INACTIVE")}</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="address">{t("contributor.address")}</Label>
            <textarea
              id="address"
              rows={3}
              className="w-full rounded-md border px-3 py-2 text-sm bg-transparent"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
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

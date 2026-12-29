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
  phone: "",
  email: "",
  address: "",
};

function toForm(c?: Contributor | null): ContributorInput {
  if (!c) return emptyForm;
  return {
    name: c.name,
    phone: c.phone,
    email: c.email,
    address: c.address,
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
            <Label htmlFor="name">
              {t("contributor.name")} <span className="text-red-600">*</span>
            </Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="phone">
                {t("contributor.phone")} <span className="text-red-600">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                pattern="[0-9]{10}"
                title={t("contributor.phoneHint")}
                value={form.phone}
                onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">{t("contributor.email")}</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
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

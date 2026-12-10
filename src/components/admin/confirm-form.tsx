"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function ConfirmForm({
  action,
  fields,
  title,
  description,
  confirmLabel = "Confirm",
  trigger,
  destructive = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  fields: Record<string, string>;
  title: string;
  description: string;
  confirmLabel?: string;
  trigger: ReactNode;
  destructive?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <span
          className={
            destructive
              ? "flex size-11 items-center justify-center rounded-full bg-shiso/10 text-shiso"
              : "flex size-11 items-center justify-center rounded-full bg-sage/20 text-forest"
          }
        >
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <DialogTitle className="mt-4 text-xl">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <form
          action={action}
          onSubmit={() => setOpen(false)}
          className="mt-6 flex flex-col gap-2 sm:flex-row-reverse"
        >
          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Button
            type="submit"
            variant={destructive ? "destructive" : "default"}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="w-full sm:w-auto">
              Cancel
            </Button>
          </DialogClose>
        </form>
      </DialogContent>
    </Dialog>
  );
}

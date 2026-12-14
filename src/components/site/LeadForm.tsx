"use client";

import { useState, type FormEvent } from "react";
import type { Lang, LeadType } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { isValidPhoneInput } from "@/lib/validate";
import { CheckIcon } from "../Icons";

type Field = "company" | "city" | "message";

export function LeadForm({
  type,
  lang,
  fields = [],
  labels = {},
  submitLabel,
  tone = "light",
}: {
  type: LeadType;
  lang: Lang;
  fields?: Field[];
  labels?: Partial<Record<Field, string>>;
  submitLabel?: string;
  tone?: "light" | "dark";
}) {
  const d = getDict(lang);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const errs: Record<string, string> = {};
    if (!data.name?.trim()) errs.name = d.common.required;
    if (!isValidPhoneInput(data.phone || "")) errs.phone = d.common.phoneInvalid;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, type, lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
      form.reset();
    } catch {
      setState("error");
    }
  }

  const dark = tone === "dark";
  const labelCls = dark ? "mb-1.5 block text-sm font-semibold text-white" : ui.label;
  const errCls = dark ? "mt-1 text-sm font-semibold text-white" : "mt-1 text-sm font-semibold text-brand-red-600";

  if (state === "done") {
    return (
      <div role="status" className={`flex items-start gap-4 rounded-2xl p-6 ${dark ? "bg-white/10 text-white" : "bg-brand-blue-50 text-ink"}`}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
          <CheckIcon size={22} />
        </span>
        <div>
          <p className="text-lg font-bold">{d.lead.successTitle}</p>
          <p className={dark ? "text-white/85" : "text-muted"}>{d.lead.successText}</p>
        </div>
      </div>
    );
  }

  const uid = `lead-${type}`;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {/* Bot tuzog'i */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={labelCls}>{d.common.name} *</label>
          <input id={`${uid}-name`} name="name" autoComplete="name" data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.name} />
          {errors.name && <p className={errCls}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={labelCls}>{d.common.phone} *</label>
          <input id={`${uid}-phone`} name="phone" type="tel" autoComplete="tel" placeholder={d.common.phonePh} data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} aria-invalid={!!errors.phone} />
          {errors.phone && <p className={errCls}>{errors.phone}</p>}
        </div>
        {fields.includes("company") && (
          <div>
            <label htmlFor={`${uid}-company`} className={labelCls}>{labels.company}</label>
            <input id={`${uid}-company`} name="company" autoComplete="organization" data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} />
          </div>
        )}
        {fields.includes("city") && (
          <div>
            <label htmlFor={`${uid}-city`} className={labelCls}>{labels.city}</label>
            <input id={`${uid}-city`} name="city" autoComplete="address-level2" data-clarity-mask="true" className={`${ui.input} ym-disable-keys`} />
          </div>
        )}
      </div>
      {fields.includes("message") && (
        <div>
          <label htmlFor={`${uid}-message`} className={labelCls}>{labels.message}</label>
          <textarea id={`${uid}-message`} name="message" rows={4} data-clarity-mask="true" className={`${ui.textarea} ym-disable-keys`} />
        </div>
      )}
      {state === "error" && <p role="alert" className={errCls}>{d.common.errorGeneric}</p>}
      <button type="submit" disabled={state === "sending"} className={`${ui.btnPrimary} sm:self-start`}>
        {state === "sending" ? d.common.sending : submitLabel || d.common.send}
      </button>
    </form>
  );
}

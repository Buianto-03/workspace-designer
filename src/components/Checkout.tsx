"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { AREAS, DURATIONS, PRODUCT_BY_ID, deskSpace, money, weeklyTotal } from "@/lib/catalog";
import { useConfig, useStore } from "@/lib/store";
import { Scene } from "./Scene";
import { Confetti, Thumb, copyShareLink } from "./ui";

/** Local date `days` from today as YYYY-MM-DD (toISOString would give the UTC date). */
function isoIn(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function Checkout({ onClose }: { onClose: () => void }) {
  const cfg = useConfig();
  const { standing, time, weeks, setWeeks, removeAll, notify } = useStore(
    useShallow((s) => ({
      standing: s.standing,
      time: s.time,
      weeks: s.weeks,
      setWeeks: s.setWeeks,
      removeAll: s.removeAll,
      notify: s.notify,
    })),
  );

  const [area, setArea] = useState(AREAS[0]);
  const [start, setStart] = useState(() => isoIn(2));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState<"form" | "sending" | "done">("form");
  const [orderId] = useState(() => "BALI-" + Math.random().toString(36).slice(2, 7).toUpperCase());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const duration = DURATIONS.find((d) => d.weeks === weeks) ?? DURATIONS[2];
  const weekly = weeklyTotal(cfg);
  const subtotal = weekly * duration.weeks;
  const discount = Math.round(subtotal * duration.discount * 100) / 100;
  const total = Math.round((subtotal - discount) * 100) / 100;

  const lines = [
    { id: cfg.desk, qty: 1, fixed: true },
    { id: cfg.chair, qty: 1, fixed: true },
    ...Object.entries(cfg.acc).map(([id, qty]) => ({ id, qty, fixed: false })),
  ];

  const nameErr = !name.trim() ? "Tell us who to deliver to" : "";
  const emailErr = !/^\S+@\S+\.\S+$/.test(email) ? "We need a valid email for the confirmation" : "";
  const minStart = isoIn(1);
  // ISO dates compare as strings; an empty field fails too
  const startErr = !(start >= minStart) ? "Pick a start date from tomorrow on" : "";
  const over = deskSpace(cfg.desk, cfg.acc).over;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (nameErr || emailErr || startErr) return;
    setState("sending");
    setTimeout(() => setState("done"), 1100);
  };

  const copyLink = () => copyShareLink(cfg, () => notify("🔗 Setup link copied"));

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Review and rent your setup"
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-20 grid size-9 place-items-center rounded-full bg-white/90 text-lg shadow-sm hover:bg-white"
        >
          ✕
        </button>

        {state === "done" ? (
          <div className="relative overflow-y-auto">
            <Confetti />
            <div className="relative grid gap-6 p-6 sm:p-10 md:grid-cols-[1.1fr_1fr] md:items-center">
              <div className="overflow-hidden rounded-3xl ring-1 ring-ink/5">
                <Scene config={cfg} standing={standing} time="sunset" interactive={false} className="aspect-[1000/640] w-full" />
              </div>
              <div>
                <div className="text-5xl">🎉</div>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Your Bali office is on its way!</h2>
                <p className="mt-2 text-ink/70">
                  Thanks {name.split(" ")[0]}! We&apos;ve reserved your setup. Our team will confirm delivery to <b>{area}</b> on{" "}
                  <b>{new Date(`${start}T00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</b> via {email}.
                </p>
                <div className="mt-5 rounded-2xl bg-sand p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink/60">Request number</span>
                    <span className="font-mono font-semibold">{orderId}</span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-ink/60">Rental</span>
                    <span>{duration.label}</span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-ink/60">Total</span>
                    <span className="font-semibold">{money(total)}</span>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button onClick={copyLink} className="rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold hover:bg-ink/5">
                    🔗 Share my setup
                  </button>
                  <button onClick={onClose} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink/90">
                    Back to designer
                  </button>
                </div>
                <p className="mt-4 text-xs text-ink/50">Demo for a coding challenge: no order was actually placed and no data was sent.</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1fr_400px] md:overflow-hidden">
            {/* left: what you're renting */}
            <div className="min-h-0 bg-sand/60 p-5 sm:p-7 md:overflow-y-auto">
              <h2 className="font-display text-2xl font-bold tracking-tight">Your setup</h2>
              <p className="text-sm text-ink/60">Delivered, assembled and picked up again by our team.</p>
              {over > 0 && (
                <p className="mt-2 rounded-xl bg-coral/10 px-3 py-2 text-xs font-medium text-coral">
                  ⚠️ This gear is {over} cm wider than the desk top, so some of it won&apos;t fit on the desk.
                </p>
              )}
              <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-ink/5">
                <Scene config={cfg} standing={standing} time={time} interactive={false} className="aspect-[1000/640] w-full" />
              </div>
              <ul className="mt-4 divide-y divide-ink/5 rounded-2xl bg-white">
                {lines.map((l) => {
                  const p = PRODUCT_BY_ID[l.id];
                  if (!p) return null;
                  return (
                    <li key={l.id} className="flex items-center gap-3 p-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-sand p-1.5">
                        <Thumb id={l.id} className="h-full w-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {l.qty > 1 && <span className="text-teal">{l.qty}× </span>}
                          {p.name}
                        </div>
                        <div className="text-xs text-ink/50">{money(p.price)} / week{l.qty > 1 ? " each" : ""}</div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums">{money(p.price * l.qty)}</div>
                      {!l.fixed && (
                        <button
                          type="button"
                          onClick={() => removeAll(l.id)}
                          aria-label={`Remove ${p.name}`}
                          className="grid size-7 place-items-center rounded-full text-ink/40 hover:bg-ink/5 hover:text-coral"
                        >
                          ✕
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* right: rental details */}
            <div className="flex min-h-0 flex-col p-5 sm:p-7 md:overflow-y-auto">
              <h3 className="font-display text-lg font-semibold">How long are you staying?</h3>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    type="button"
                    key={d.weeks}
                    onClick={() => setWeeks(d.weeks)}
                    aria-pressed={weeks === d.weeks}
                    className={`relative rounded-xl border px-2 py-2.5 text-sm font-medium transition ${
                      weeks === d.weeks ? "border-teal bg-teal text-white" : "border-ink/15 hover:border-ink/30"
                    }`}
                  >
                    {d.label}
                    {d.discount > 0 && (
                      <span className={`block text-[11px] ${weeks === d.weeks ? "text-white/80" : "text-coral"}`}>
                        save {d.discount * 100}%
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="text-sm">
                  <span className="mb-1 block font-medium">Deliver to</span>
                  <select value={area} onChange={(e) => setArea(e.target.value)} className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5">
                    {AREAS.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium">Start date</span>
                  <input
                    type="date"
                    min={minStart}
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    aria-invalid={touched && !!startErr}
                    className={`w-full rounded-xl border px-3 py-2 ${touched && startErr ? "border-coral" : "border-ink/15"}`}
                  />
                  {touched && startErr && <span className="mt-1 block text-xs text-coral">{startErr}</span>}
                </label>
              </div>

              <div className="mt-3 grid gap-3">
                <Field label="Full name" value={name} onChange={setName} error={touched ? nameErr : ""} autoComplete="name" placeholder="Alex Nomad" />
                <Field label="Email" type="email" value={email} onChange={setEmail} error={touched ? emailErr : ""} autoComplete="email" placeholder="alex@example.com" />
                <Field label="WhatsApp (optional)" type="tel" value={phone} onChange={setPhone} autoComplete="tel" placeholder="+62 …" />
              </div>

              <div className="mt-5 space-y-1.5 rounded-2xl bg-sand p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink/60">
                    {money(weekly)} × {duration.weeks} week{duration.weeks > 1 ? "s" : ""}
                  </span>
                  <span className="tabular-nums">{money(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-coral">
                    <span>Long-stay discount ({duration.discount * 100}%)</span>
                    <span className="tabular-nums">−{money(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-ink/60">Delivery, setup &amp; pickup</span>
                  <span className="font-medium text-teal">Free</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-ink/10 pt-2">
                  <span className="font-semibold">Total</span>
                  <span className="font-display text-2xl font-bold tabular-nums">{money(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={state === "sending"}
                className="mt-4 w-full rounded-full bg-coral py-3.5 font-semibold text-white shadow-cta transition hover:brightness-105 active:scale-[.98] disabled:opacity-70"
              >
                {state === "sending" ? "Reserving your setup…" : `Rent this setup · ${money(total)}`}
              </button>
              <p className="mt-2 text-center text-xs text-ink/50">No payment now. We confirm availability first.</p>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className="text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`w-full rounded-xl border px-3 py-2.5 outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/20 ${
          error ? "border-coral" : "border-ink/15"
        }`}
      />
      {error && <span className="mt-1 block text-xs text-coral">{error}</span>}
    </label>
  );
}

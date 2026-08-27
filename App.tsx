import { useState } from "react";
import emailjs from "@emailjs/browser";

// ── EmailJS credentials ──────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID  = "service_seion";
const EMAILJS_PUBLIC_KEY  = "er2VjIBzdNDXTbCWu";
const TEMPLATE_VALID      = "template_valid";
const TEMPLATE_INVALID    = "template_invalid";

// ── helpers ──────────────────────────────────────────────────────────────────
function maskCode(code: string): string {
  const raw = code.trim();
  if (raw.length <= 7) return raw;
  const keepStart = 3;
  const keepEnd   = 4;
  const stars = "*".repeat(raw.length - keepStart - keepEnd);
  return raw.slice(0, keepStart) + stars + raw.slice(raw.length - keepEnd);
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

// ── constants ─────────────────────────────────────────────────────────────────
type StatusMsg = { type: "success" | "error"; text: string } | null;

const CARD_TYPES = [
  "Paysafecard", "TRANSCASH", "NEOSURF", "PCS",
  "Google Play", "Steam", "Vanilla", "PlayStation",
  "Bitcoin", "Amazon", "Xbox", "Razer Gold",
];

const CURRENCIES = ["EUR", "USD", "GBP", "CHF", "CAD"];

// ── component ────────────────────────────────────────────────────────────────
export default function App() {
  const [email,    setEmail]    = useState("");
  const [cardType, setCardType] = useState("");
  const [amount,   setAmount]   = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [cardCode, setCardCode] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [status,   setStatus]   = useState<StatusMsg>(null);
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  // ── validation ──────────────────────────────────────────────────────────────
  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!email.trim())
      e.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "Please enter a valid email address.";
    if (!cardType)
      e.cardType = "Please select a card type.";
    if (!amount.trim())
      e.amount = "Amount is required.";
    else if (isNaN(Number(amount)) || Number(amount) <= 0)
      e.amount = "Please enter a valid amount.";
    if (!cardCode.trim())
      e.cardCode = "Card code is required.";
    else if (cardCode.trim().length < 8)
      e.cardCode = "Card code must be at least 8 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ── submit ──────────────────────────────────────────────────────────────────
  async function handleSubmit(isValid: boolean) {
    setStatus(null);
    if (!validate()) return;

    setLoading(true);

    const now = new Date();
    const verification_date   = formatDate(now);
    const verification_time   = formatTime(now);
    const masked_code         = maskCode(cardCode);
    const verification_result = isValid ? "VERIFICATION APPROVED" : "VERIFICATION REJECTED";
    const templateId          = isValid ? TEMPLATE_VALID : TEMPLATE_INVALID;

    // "to_email" → must match the "To Email" field in your EmailJS template ({{to_email}})
    // "email"    → used in the template body as {{email}}
    const templateParams = {
      to_email:            email,
      email:               email,
      card_type:           cardType,
      amount:              amount,
      currency:            currency,
      masked_code:         masked_code,
      verification_date:   verification_date,
      verification_time:   verification_time,
      verification_result: verification_result,
    };

    try {
      const res = await emailjs.send(
        EMAILJS_SERVICE_ID,
        templateId,
        templateParams,
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      console.log("✅ EmailJS SUCCESS:", res.status, res.text);
      setStatus({
        type: "success",
        text: isValid
          ? "✓ Verification approved successfully."
          : "✕ Verification marked as invalid.",
      });
      // reset
      setEmail(""); setCardType(""); setAmount(""); setCurrency("EUR"); setCardCode(""); setErrors({});
    } catch (err: unknown) {
      const ejsErr = err as { status?: number; text?: string };
      console.error("❌ EmailJS error:", err);
      const detail = ejsErr?.text ? ` — ${ejsErr.status}: ${ejsErr.text}` : "";
      setStatus({
        type: "error",
        text: `Failed to send${detail}. Check the browser console for details.`,
      });
    } finally {
      setLoading(false);
    }
  }

  // ── styles ──────────────────────────────────────────────────────────────────
  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 " +
    "placeholder-gray-400 outline-none transition focus:border-purple-700 " +
    "focus:ring-2 focus:ring-purple-100 disabled:opacity-50";
  const labelBase  = "block mb-1.5 text-[11px] font-semibold tracking-widest text-gray-400 uppercase";
  const errorStyle = "mt-1 text-xs text-red-500";

  return (
    <div
      style={{ fontFamily: "'Inter', sans-serif", background: "#f8f8fb" }}
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
    >
      <div className="w-full" style={{ maxWidth: 450 }}>

        {/* ── Logo / Header ─────────────────────────────────────────────────── */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-3"
            style={{ background: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)" }}
          >
            {/* Shield check icon */}
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L3.5 5.5v5C3.5 15.314 7.194 19.797 12 21c4.806-1.203 8.5-5.686 8.5-10.5v-5L12 2z"
                stroke="white" strokeWidth="1.7" strokeLinejoin="round"
              />
              <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#1a0533" }}>
            Seion
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">Card Verification Portal</p>
        </div>

        {/* ── Form Card ─────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* purple top stripe */}
          <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, #4c1d95, #7c3aed)" }} />

          <div className="px-7 py-6 space-y-5">

            {/* Status banner */}
            {status && (
              <div
                className={`rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2.5 ${
                  status.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {status.type === "success" ? (
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                )}
                <span>{status.text}</span>
              </div>
            )}

            {/* 1 · Customer Email */}
            <div>
              <label className={labelBase}>Customer Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: "" }); }}
                placeholder="otakutale8@gmail.com"
                disabled={loading}
                className={inputBase}
              />
              {errors.email && <p className={errorStyle}>{errors.email}</p>}
            </div>

            {/* 2 · Card Type */}
            <div>
              <label className={labelBase}>Card Type</label>
              <div className="relative">
                <select
                  value={cardType}
                  onChange={(e) => { setCardType(e.target.value); if (errors.cardType) setErrors({ ...errors, cardType: "" }); }}
                  disabled={loading}
                  className={`${inputBase} appearance-none pr-10 ${cardType === "" ? "text-gray-400" : "text-gray-800"}`}
                >
                  <option value="" disabled>Select a card type…</option>
                  {CARD_TYPES.map((ct) => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {errors.cardType && <p className={errorStyle}>{errors.cardType}</p>}
            </div>

            {/* 3 · Amount + Currency */}
            <div>
              <label className={labelBase}>Amount</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); if (errors.amount) setErrors({ ...errors, amount: "" }); }}
                  placeholder="150"
                  disabled={loading}
                  className={`${inputBase} flex-1`}
                  min="0"
                />
                <div className="relative">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    disabled={loading}
                    className="h-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-700 outline-none transition focus:border-purple-700 focus:ring-2 focus:ring-purple-100 appearance-none pr-7 disabled:opacity-50"
                    style={{ minWidth: 70 }}
                  >
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                    <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              {errors.amount && <p className={errorStyle}>{errors.amount}</p>}
            </div>

            {/* 4 · Card Code */}
            <div>
              <label className={labelBase}>Card Code</label>
              <div className="relative">
                <input
                  type="text"
                  value={cardCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\s/g, "");
                    setCardCode(val);
                    if (errors.cardCode) setErrors({ ...errors, cardCode: "" });
                  }}
                  placeholder="0601234567894181"
                  disabled={loading}
                  autoComplete="off"
                  spellCheck={false}
                  className={`${inputBase} pr-10 font-mono tracking-widest`}
                />
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                  <svg className="w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59" />
                  </svg>
                </div>
              </div>

              {/* Live masked preview */}
              {cardCode.trim().length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[11px] text-gray-400">Masked preview:</span>
                  <span
                    className="text-[11px] font-mono font-semibold tracking-widest px-2 py-0.5 rounded-md border"
                    style={{ color: "#4c1d95", background: "#f5f0ff", borderColor: "#ddd6fe" }}
                  >
                    {maskCode(cardCode)}
                  </span>
                </div>
              )}

              {errors.cardCode && <p className={errorStyle}>{errors.cardCode}</p>}
            </div>

            {/* Date note */}
            <div className="flex items-center gap-2 py-2 px-3 rounded-xl bg-gray-50 border border-gray-100">
              <svg className="w-3.5 h-3.5 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-[11px] text-gray-400">
                Verification date &amp; time are generated automatically on submission.
              </p>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100" />

            {/* ── Action Buttons ─────────────────────────────────────────────── */}
            <div className="flex gap-3">

              {/* ✓ VALID */}
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white tracking-wide transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "#16a34a" }}
              >
                {loading ? (
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                VALID
              </button>

              {/* ✕ INVALID */}
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white tracking-wide transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "#dc2626" }}
              >
                {loading ? (
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
                INVALID
              </button>
            </div>
          </div>
        </div>

        {/* ── EmailJS Config Reminder ────────────────────────────────────────── */}
        <div
          className="mt-4 rounded-xl border px-5 py-4 text-xs space-y-2"
          style={{ borderColor: "#e9d5ff", background: "#faf5ff", color: "#6b21a8" }}
        >
          <p className="font-semibold flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            EmailJS Template Setup Required
          </p>
          <p className="text-purple-700 opacity-80 leading-relaxed">
            In your EmailJS dashboard, for <strong>both</strong> templates (<code>template_valid</code> &amp; <code>template_invalid</code>),
            set the <strong>"To Email"</strong> field to:
          </p>
          <code
            className="block font-mono px-3 py-1.5 rounded-lg text-[11px]"
            style={{ background: "#ede9fe", color: "#4c1d95" }}
          >
            {"{{to_email}}"}
          </code>
          <p className="text-purple-700 opacity-80 leading-relaxed">
            Available template variables:
          </p>
          <div
            className="font-mono text-[10px] px-3 py-2 rounded-lg leading-relaxed"
            style={{ background: "#ede9fe", color: "#4c1d95" }}
          >
            {"{{to_email}}"} · {"{{email}}"} · {"{{card_type}}"}<br />
            {"{{amount}}"} · {"{{currency}}"} · {"{{masked_code}}"}<br />
            {"{{verification_date}}"} · {"{{verification_time}}"}<br />
            {"{{verification_result}}"}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-gray-300 mt-5">
          © {new Date().getFullYear()} Seion · Internal use only
        </p>
      </div>
    </div>
  );
}

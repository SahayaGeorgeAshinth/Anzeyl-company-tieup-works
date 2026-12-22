"use client";
import { useState } from "react";
import { estimate, fmtCount, fmtRs, readNumber, whatsappText, type Usage } from "@/lib/waCost";
import { waRates } from "@/lib/waRates";
import { waLink } from "@/site";
import { useToolUsed } from "./useToolUsed";

const MAX_NUMBERS = 10;
const KINDS = [
  { key: "marketing", label: "Marketing", help: "Offers, launches and reminders to buy" },
  { key: "utility", label: "Utility", help: "Order, delivery and payment updates" },
  { key: "authentication", label: "Authentication", help: "One-time passwords" },
] as const;
type Key = (typeof KINDS)[number]["key"];

function Field({ id, label, help, value, onChange, decimals }: { id: string; label: string; help?: string; value: string; onChange: (v: string) => void; decimals?: boolean }) {
  const bad = readNumber(value, decimals) === null;
  return (
    <div className="tl-field">
      <label htmlFor={id}>{label}</label>
      {help && <span className="tl-help" id={`${id}-h`}>{help}</span>}
      <input id={id} inputMode={decimals ? "decimal" : "numeric"} autoComplete="off" maxLength={24} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={bad || undefined} aria-describedby={[help && `${id}-h`, bad && `${id}-e`].filter(Boolean).join(" ") || undefined} />
      {bad && <span className="err" id={`${id}-e`} role="alert">{decimals ? "Use an amount up to Rs 9,99,99,999, like 2,500." : "Use a whole number up to 9,99,99,999, like 2,000."}</span>}
    </div>
  );
}

export function WaCalculator() {
  const [n, setN] = useState<Record<Key, string>>({ marketing: "2,000", utility: "1,000", authentication: "0" });
  const [service, setService] = useState(["1,500"]);
  const [fee, setFee] = useState("0");
  const [touched, setTouched] = useState(false);
  const used = useToolUsed();
  const edit = (f: () => void) => { f(); setTouched(true); used(); };

  const num = (v: string, d?: boolean) => readNumber(v, d) ?? 0;
  const usage: Usage = { marketing: num(n.marketing), utility: num(n.utility), authentication: num(n.authentication), service: service.map((s) => num(s)), providerFee: num(fee, true) };
  const invalid = [n.marketing, n.utility, n.authentication, ...service].some((v) => readNumber(v) === null) || readNumber(fee, true) === null;
  const e = estimate(usage);
  const many = service.length > 1;

  return (
    <div className="tl-calc">
      <div className="tl-in" role="group" aria-labelledby="tl-in-h">
        <h2 id="tl-in-h">Your messages in a month</h2>
        <p className="mut">{touched ? "The estimate updates as you type." : "These are example numbers. Change them to yours."}</p>
        {KINDS.map((k) => <Field key={k.key} id={`tl-${k.key}`} label={k.label} help={k.help} value={n[k.key]} onChange={(v) => edit(() => setN((p) => ({ ...p, [k.key]: v })))} />)}
        <div className="tl-field">
          <label htmlFor="tl-numbers">WhatsApp phone numbers</label>
          <span className="tl-help" id="tl-numbers-h">Each number gets its own {fmtCount(waRates.freeServicePerNumber)} free service messages</span>
          <select id="tl-numbers" aria-describedby="tl-numbers-h" value={service.length} onChange={(ev) => { const c = Number(ev.target.value); edit(() => setService((p) => Array.from({ length: c }, (_, i) => p[i] ?? "0"))); }}>
            {Array.from({ length: MAX_NUMBERS }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </div>
        {service.map((v, i) => (
          <Field key={i} id={`tl-service-${i}`} label={many ? `Service messages, number ${i + 1}` : "Service"} help={i ? undefined : "Replies you send in the 24 hours after a customer writes to you"} value={v} onChange={(x) => edit(() => setService((p) => p.map((y, j) => (j === i ? x : y))))} />
        ))}
        <Field id="tl-fee" label="Provider fee, in rupees a month" help="Your WhatsApp software or provider, if it charges one. Leave it at 0 if you don't know yet." value={fee} onChange={(v) => edit(() => setFee(v))} decimals />
      </div>

      <div className="tl-out" role="group" aria-labelledby="tl-out-h">
        <h2 id="tl-out-h">Estimated monthly bill</h2>
        <output className="tl-total" htmlFor="tl-marketing tl-utility tl-authentication tl-numbers tl-fee">{fmtRs(e.total)}</output>
        <p>{invalid ? "One of your numbers can't be read, so it is counted as 0." : "Including GST"}</p>
        <ul>
          {e.lines.map((l) => (
            <li key={l.key}>
              <span>{l.label}<small>{l.free > 0 && <>{fmtCount(l.count)} sent, {fmtCount(l.free)} free<br /></>}{fmtCount(l.charged)} x Rs {l.rate}</small></span>
              <b>{fmtRs(l.amount)}</b>
            </li>
          ))}
          <li><span>Meta charges</span><b>{fmtRs(e.meta)}</b></li>
          <li><span>Provider fee</span><b>{fmtRs(e.providerFee)}</b></li>
          <li><span>GST<small>18% of {fmtRs(e.beforeTax)}</small></span><b>{fmtRs(e.gst)}</b></li>
          <li className="sum"><span>Total for the month</span><b>{fmtRs(e.total)}</b></li>
        </ul>
        {usage.authentication > waRates.authenticationTierFrom && <p>Meta charges a lower rate above {fmtCount(waRates.authenticationTierFrom)} authentication messages a month, so your real bill should be a little lower than this.</p>}
        {invalid
          ? <p className="tl-small">Correct the marked number and you can send this estimate to us on WhatsApp.</p>
          : <><a className="btn or" href={waLink(whatsappText(usage, e))} data-ev="click_whatsapp" rel="noopener">Send this estimate to us on WhatsApp</a>
            <p className="tl-small">Opens WhatsApp with these totals written in. Nothing is sent until you press send there.</p></>}
      </div>
    </div>
  );
}

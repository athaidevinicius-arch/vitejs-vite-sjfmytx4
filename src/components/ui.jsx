import React, { useState, useEffect } from 'react';
import { T, parseBRL } from '../utils';

export const Card = ({ children, style = {}, accent }) => (
  <div style={{ background: T.card, borderRadius: 14, border: `1px solid ${accent ? accent + "33" : T.border}`, padding: "18px 20px", boxShadow: "0 1px 6px rgba(0,0,0,.05)", ...style }}>{children}</div>
);

export const Lbl = ({ children }) => <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: T.slate, textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 6 }}>{children}</label>;

export const Chip = ({ label, icon, sub, active, onClick, cor }) => (
  <button onClick={onClick} style={{ padding: "9px 5px", border: `2px solid ${active ? (cor || T.blue) : T.border}`, borderRadius: 10, background: active ? (cor || T.blue) + "15" : T.white, cursor: "pointer", textAlign: "center", transition: "all .2s", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
    {icon && <span style={{ fontSize: 14 }}>{icon}</span>}
    <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? T.text : T.text2 }}>{label}</span>
    {sub && <span style={{ fontSize: 9, color: active ? (cor || T.blue) : T.muted }}>{sub}</span>}
  </button>
);

export const Btn = ({ children, onClick, v = "primary", full }) => {
  const m = { primary: { bg: T.blue, col: "#fff" }, green: { bg: T.green, col: "#fff" }, ghost: { bg: "transparent", col: T.slate } };
  const s = m[v] || m.primary;
  return <button onClick={onClick} style={{ padding: "12px 20px", background: s.bg, color: s.col, border: v === "ghost" ? `1.5px solid ${T.border}` : "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", width: full ? "100%" : "auto" }}>{children}</button>;
};

export const FInput = ({ label, value, onChange, placeholder, type = "text", rows }) => {
  const [f, setF] = useState(false);
  const base = { width: "100%", boxSizing: "border-box", border: `1.5px solid ${f ? T.blue : T.border}`, borderRadius: 9, fontSize: 14, padding: "10px 12px", outline: "none", fontFamily: "inherit" };
  return (
    <div style={{ marginBottom: 10 }}>
      {label && <Lbl>{label}</Lbl>}
      {rows ? <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={{...base, resize: "vertical"}} onFocus={() => setF(true)} onBlur={() => setF(false)} /> : <input type={type} value={value} onChange={onChange} placeholder={placeholder} style={base} onFocus={() => setF(true)} onBlur={() => setF(false)} />}
    </div>
  );
};

export const MInput = ({ label, value, onChange, hint }) => {
  const [raw, setRaw] = useState(value || "");
  const [f, setF] = useState(false);
  useEffect(() => { if (!f) setRaw(value || ""); }, [value, f]);
  const commit = () => { setF(false); const n = parseBRL(raw); setRaw(n ? n.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : ""); onChange(raw); };
  return (
    <div style={{ marginBottom: 10 }}>
      {label && <Lbl>{label}</Lbl>}
      <div style={{ position: "relative" }}>
        <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: T.muted, fontSize: 13, fontWeight: 600 }}>R$</span>
        <input value={raw} onChange={e => setRaw(e.target.value.replace(/[^0-9.,]/g, ""))} onFocus={() => setF(true)} onBlur={commit} style={{ width: "100%", padding: "12px 12px 12px 30px", border: `1.5px solid ${f ? T.blue : T.border}`, borderRadius: 9, fontSize: 16, outline: "none", boxSizing: "border-box" }} />
      </div>
    </div>
  );
};

export const NInput = ({ label, value, onChange, suffix }) => {
  const [f, setF] = useState(false);
  return (
    <div style={{ marginBottom: 10 }}>
      {label && <Lbl>{label}</Lbl>}
      <div style={{ position: "relative" }}>
        <input type="text" value={value} onChange={onChange} onFocus={() => setF(true)} onBlur={() => setF(false)} style={{ width: "100%", padding: suffix ? "12px 28px 12px 12px" : "12px", border: `1.5px solid ${f ? T.blue : T.border}`, borderRadius: 9, fontSize: 16, outline: "none", boxSizing: "border-box" }} />
        {suffix && <span style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", color: T.muted, fontSize: 12, fontWeight: 600 }}>{suffix}</span>}
      </div>
    </div>
  );
};

export const Toggle = ({ label, checked, onChange, sub }) => (
  <div onClick={() => onChange(!checked)} style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", padding: "10px 12px", borderRadius: 9, border: `1.5px solid ${checked ? T.green+"55" : T.border}`, background: checked ? T.greenL : T.white, marginBottom: 4 }}>
    <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${checked ? T.green : T.border}`, background: checked ? T.green : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
      {checked && <span style={{ color: "#fff", fontSize: 11, fontWeight: 900, lineHeight: 1 }}>✓</span>}
    </div>
    <div><p style={{ margin: 0, fontSize: 12, color: T.text, fontWeight: checked ? 600 : 400 }}>{label}</p>{sub && <p style={{ margin: 0, fontSize: 10, color: T.muted }}>{sub}</p>}</div>
  </div>
);
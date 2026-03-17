import React from "react";
import { T, AREAS, OAB_T, COMPLEXIDADES, FASES, fmt, parseBRL, uid, dataBr } from "../utils";
import { Card, Chip, Btn, FInput, MInput, NInput, Toggle, Lbl } from "../components/ui";

export default function Calculadora({ form, setForm, step, setStep, hist, setHist, recs, setRecs, sett, analisarIA }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const oabL = OAB_T[form.area] || { min: 10, max: 20, sug: 15, h: 350 };
  const multL = COMPLEXIDADES.find(c => c.id === form.complexidade)?.mult || 1;
  const parcL = parseInt(form.parcelas) || 1;

  const calcularResultado = () => {
    let pl = 0, pct = 0;
    if (form.tipoHonorario === "prolabore") {
      const q = parseFloat(form.qtd) || 0, u = parseBRL(form.valorUnit);
      pl = form.tipoProLabore === "fixo" ? u : q * u;
    } else if (form.tipoHonorario === "percentual") {
      pct = parseBRL(form.valorCausa) * ((parseFloat(form.percentualExito) || oabL.sug) / 100);
    } else if (form.tipoHonorario === "misto") {
      pl = parseBRL(form.valorFixoMisto);
      pct = parseBRL(form.valorCausa) * ((parseFloat(form.percentualMisto) || Math.round(oabL.sug / 2)) / 100);
    }
    const bruto = (pl + pct) * multL;
    const desc = bruto * ((parseFloat(form.desconto) || 0) / 100);
    return { pl, pct, bruto, desc, liq: bruto - desc };
  };

  const resL = calcularResultado();
  const par1L = resL.liq / parcL;

  const progresso = () => { let p = 0; if (form.area) p++; if (form.tipoHonorario) p++; if (resL.liq > 0) p++; return p; };
  const pct = Math.round((progresso() / 3) * 100);

  const gerarPropostaLocal = () => {
    const ent = { id: uid(), data: new Date().toISOString(), form: { ...form }, res: resL, parcelas: parcL, parcela: par1L, mult: multL };
    setHist([ent, ...hist]);
    if (resL.liq > 0) {
      const novos = [];
      for (let i = 0; i < parcL; i++) {
        const d = new Date(); d.setMonth(d.getMonth() + i);
        novos.push({ id: uid(), propostaId: ent.id, cliente: form.cliente, valor: par1L, vencimento: d.toISOString().split("T")[0], status: "pendente", parcela: i + 1, total: parcL });
      }
      setRecs([...recs, ...novos]);
    }
    setStep(4);
  };

  if (step === 4 && hist[0]) {
    const ent = hist[0];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ background: `linear-gradient(135deg,${T.green},#15803d)`, borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
          <p style={{ margin: "0 0 3px", fontSize: 10, color: "rgba(255,255,255,.7)", textTransform: "uppercase" }}>✓ Proposta Gerada</p>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#fff" }}>{fmt(ent.res.liq)}</p>
        </div>
        <Card style={{ textAlign: "center", color: T.text }}>
           <p style={{ fontSize: 16, fontWeight: 700 }}>Cliente: {ent.form.cliente || "Não informado"}</p>
           <p style={{ fontSize: 12, color: T.muted }}>Proposta salva no Histórico e valores lançados no módulo Recebimentos.</p>
        </Card>
        <Btn v="ghost" full onClick={() => { setForm({}); setStep(1); }}>+ Nova Proposta</Btn>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Barra de Progresso */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: T.slate, fontWeight: 600 }}>Preenchimento</span>
          <span style={{ fontSize: 11, color: T.blue, fontWeight: 700 }}>{pct}%</span>
        </div>
        <div style={{ height: 5, background: T.border, borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg,${T.blue},${T.green})`, borderRadius: 3, transition: "width .5s" }} />
        </div>
      </div>

      <Card>
        <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: T.text }}>1. Área do Direito</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 }}>
          {AREAS.map(a => <Chip key={a.id} label={a.label} icon={a.icon} active={form.area === a.id} onClick={() => set("area", a.id)} cor={a.cor} />)}
        </div>
        {form.area && (
          <div style={{ marginTop: 10, background: T.blueL, borderRadius: 8, padding: "8px 12px", display: "flex", gap: 10, alignItems: "center", border: `1px solid ${T.blueM}` }}>
            <span style={{ fontSize: 16 }}>{AREAS.find(a => a.id === form.area)?.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 11, color: T.blue, fontWeight: 700 }}>Tabela OAB — {AREAS.find(a => a.id === form.area)?.label}</p>
              <p style={{ margin: 0, fontSize: 10, color: T.slate }}>Sugestão: <strong style={{ color: T.gold }}>{oabL.sug}%</strong> · PL ref.: R${oabL.h}/h</p>
            </div>
          </div>
        )}
      </Card>

      {form.area && (
        <Card>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700 }}>2. Fase</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                {FASES.map(f => <Chip key={f.id} label={f.label} active={form.fase === f.id} onClick={() => set("fase", f.id)} />)}
              </div>
            </div>
            <div>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700 }}>3. Complexidade</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {COMPLEXIDADES.map(c => <Chip key={c.id} label={c.label} sub={c.sub} active={form.complexidade === c.id} onClick={() => set("complexidade", c.id)} cor={c.cor} />)}
              </div>
            </div>
          </div>
        </Card>
      )}

      {form.area && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>4. Estrutura dos Honorários</p>
            <button onClick={analisarIA} style={{ padding: "5px 10px", background: T.purpleL, border: `1px solid ${T.purple}44`, borderRadius: 7, cursor: "pointer", fontSize: 10, fontWeight: 700, color: T.purple }}>🤖 Sugerir IA</button>
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
            {[{ id: "prolabore", icon: "⏱️", l: "Pro Labore", s: "Fixo" }, { id: "percentual", icon: "📊", l: "Percentual", s: "% êxito" }, { id: "misto", icon: "🔀", l: "Misto", s: "PL + %" }].map(t => {
              const on = form.tipoHonorario === t.id;
              return (
                <button key={t.id} onClick={() => set("tipoHonorario", t.id)} style={{ padding: "13px 6px", border: `2px solid ${on ? T.blue : T.border}`, borderRadius: 10, background: on ? T.blueL : T.white, cursor: "pointer", textAlign: "center" }}>
                  <div style={{ fontSize: 20 }}>{t.icon}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: on ? T.blue : T.text2 }}>{t.l}</div>
                </button>
              );
            })}
          </div>

          {(form.tipoHonorario === "prolabore" || form.tipoHonorario === "misto") && (
            <div style={{ background: "#f0f7ff", borderRadius: 10, padding: 14, marginBottom: 12 }}>
              <MInput label="Valor do Pro Labore (R$)" value={form.valorFixoMisto} onChange={v => set("valorFixoMisto", v)} />
            </div>
          )}

          {(form.tipoHonorario === "percentual" || form.tipoHonorario === "misto") && (
            <div style={{ background: T.greenL, borderRadius: 10, padding: 14, marginBottom: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
                <MInput label="Valor da Causa" value={form.valorCausa} onChange={v => set("valorCausa", v)} />
                <NInput label="% de Êxito" value={form.percentualExito} onChange={e => set("percentualExito", e.target.value)} suffix="%" />
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
            <FInput label="Nome do cliente" value={form.cliente} onChange={e => set("cliente", e.target.value)} placeholder="Nome" />
            <NInput label="Desconto (%)" value={form.desconto} onChange={e => set("desconto", e.target.value)} suffix="%" />
            <NInput label="Parcelas" value={form.parcelas} onChange={e => set("parcelas", e.target.value)} suffix="×" />
          </div>

          <Lbl>Documentos automáticos</Lbl>
          <Toggle label="Contrato de Honorários" checked={form.gerarContrato} onChange={v => set("gerarContrato", v)} />
          <Toggle label="Procuração Ad Judicia" checked={form.gerarProcuracao} onChange={v => set("gerarProcuracao", v)} />
          <Toggle label="Declaração de Hipossuficiência" checked={form.gerarHipo} onChange={v => set("gerarHipo", v)} />
        </Card>
      )}

      {resL.liq > 0 && (
        <div style={{ background: `linear-gradient(135deg,${T.blue},${T.blue2})`, borderRadius: 16, padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <p style={{ margin: "0 0 3px", fontSize: 9, color: "rgba(255,255,255,.65)", textTransform: "uppercase" }}>Total dos Honorários</p>
            <p style={{ margin: "0 0 4px", fontSize: 32, fontWeight: 900, color: "#fff" }}>{fmt(resL.liq)}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: 9, color: "rgba(255,255,255,.65)" }}>Parcelado em</p>
            <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: "#fff" }}>{parcL}× {fmt(par1L)}</p>
          </div>
        </div>
      )}

      {form.tipoHonorario && <Btn v="primary" full onClick={gerarPropostaLocal}>✓ Gerar Proposta →</Btn>}
    </div>
  );
}
import React from "react";
import { T, fmt, dataBr, abrirWA, hoje } from "../utils";
import { Card, Btn, FInput } from "../components/ui";

export default function Recebimentos({ recs, setRecs, dadosPgto, setDadosPgto }) {
  const hj = hoje();
  const atualizados = recs.map(r => r.status === "pendente" && r.vencimento < hj ? { ...r, status: "atrasado" } : r);

  const enviarCobranca = (r) => {
    const pix = dadosPgto.pix ? `\n\n💳 *CHAVE PIX:* ${dadosPgto.pix}` : "";
    abrirWA(`*🔔 AVISO DE VENCIMENTO*\nPrezado(a) *${r.cliente}*,\nLembrando da parcela de *${fmt(r.valor)}*.\n📅 Venc: ${dataBr(new Date(r.vencimento + "T12:00:00"))}${pix}`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Card>
        <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700 }}>Sua Chave PIX (Para Cobrança)</p>
        <FInput label="Chave PIX" value={dadosPgto.pix || ""} onChange={e => setDadosPgto({ ...dadosPgto, pix: e.target.value })} placeholder="CPF, Telefone ou E-mail" />
      </Card>

      {atualizados.map(r => (
        <Card key={r.id} style={{ borderLeft: `4px solid ${r.status === "atrasado" ? T.red : r.status === "pago" ? T.green : T.gold}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>{r.cliente}</p>
              <p style={{ margin: 0, fontSize: 11, color: T.muted }}>Vencimento: {dataBr(new Date(r.vencimento + "T12:00:00"))}</p>
            </div>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: r.status === "pago" ? T.green : T.text }}>{fmt(r.valor)}</p>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {r.status !== "pago" && <Btn onClick={() => enviarCobranca(r)} full>💬 Cobrar</Btn>}
            {r.status !== "pago" && <Btn v="green" onClick={() => setRecs(prev => prev.map(x => x.id === r.id ? { ...x, status: "pago" } : x))} full>✓ Baixar</Btn>}
          </div>
        </Card>
      ))}
    </div>
  );
}
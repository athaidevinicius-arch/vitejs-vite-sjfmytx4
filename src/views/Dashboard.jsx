import React from "react";
import { T, fmt } from "../utils";
import { Card } from "../components/ui";

export default function Dashboard({ recs }) {
  const pago = recs.filter(r => r.status === "pago").reduce((s, r) => s + r.valor, 0);
  
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: `linear-gradient(135deg, ${T.blue}, ${T.blue2})`, borderRadius: 16, padding: "20px", color: "#fff" }}>
        <p style={{ margin: "0 0 5px", fontSize: 11, textTransform: "uppercase" }}>Total Recebido</p>
        <p style={{ margin: 0, fontSize: 32, fontWeight: 900 }}>{fmt(pago)}</p>
      </div>
      <Card style={{ textAlign: "center", color: T.muted }}>
        <p style={{ fontSize: 24, margin: "0 0 10px" }}>⚖️</p>
        <p style={{ fontSize: 13 }}>Seu escritório sob controle. Utilize o menu abaixo para navegar.</p>
      </Card>
    </div>
  );
}
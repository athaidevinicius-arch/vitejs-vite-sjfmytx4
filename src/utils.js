export const T = {
  bg: "#f4f7fb", white: "#ffffff", card: "#ffffff", border: "#e2e8f0", text: "#1e293b", text2: "#475569", muted: "#94a3b8",
  blue: "#2563eb", blueL: "#eff6ff", blueM: "#dbeafe", green: "#16a34a", greenL: "#f0fdf4", gold: "#d97706", goldL: "#fffbeb",
  red: "#dc2626", redL: "#fef2f2", whats: "#25D366"
};

export const AREAS = [
  { id: "trabalhista", label: "Trabalhista", icon: "⚖️", cor: "#dc2626" },
  { id: "previdenciario", label: "Previdenciário", icon: "🛡️", cor: "#2563eb" },
  { id: "civel", label: "Cível", icon: "📋", cor: "#16a34a" },
  { id: "familia", label: "Família", icon: "🏠", cor: "#d97706" }
];

export const OAB_T = {
  trabalhista: { min: 20, max: 35, sug: 30, h: 350 }, previdenciario: { min: 20, max: 30, sug: 25, h: 300 },
  civel: { min: 10, max: 20, sug: 15, h: 400 }, familia: { min: 10, max: 20, sug: 15, h: 350 }
};

export const COMPLEXIDADES = [
  { id: "simples", label: "Simples", mult: 1.0, cor: "#16a34a" }, { id: "media", label: "Média", mult: 1.3, cor: "#d97706" },
  { id: "alta", label: "Alta", mult: 1.7, cor: "#ea580c" }
];

export const FASES = [{ id: "consulta", label: "Consulta" }, { id: "1grau", label: "1º Grau" }, { id: "superior", label: "Tribunais" }];

export const fmt = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
export const parseBRL = s => parseFloat(String(s || "").replace(/\./g, "").replace(",", ".")) || 0;
export const dataBr = d => d ? new Date(d).toLocaleDateString("pt-BR") : "—";
export const hoje = () => new Date().toISOString().split("T")[0];
export const uid = () => Math.random().toString(36).slice(2, 9);

export const LS = {
  get: (k, d) => { try { const v = localStorage.getItem("hf3_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem("hf3_" + k, JSON.stringify(v)); } catch { } },
};

export const imprimirPropostaPDF = (htmlContent) => {
  const printFrame = document.createElement('iframe');
  printFrame.style.cssText = 'position:fixed; right:0; bottom:0; width:0; height:0; border:0;';
  document.body.appendChild(printFrame);
  printFrame.contentDocument.write(htmlContent);
  printFrame.contentDocument.close();
  printFrame.contentWindow.focus();
  setTimeout(() => { printFrame.contentWindow.print(); document.body.removeChild(printFrame); }, 500);
};

export const abrirWA = (msg) => window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
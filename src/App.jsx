import React, { useState, useCallback, useRef, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

/* ══════ TOKENS ══════ */
const T={
  bg:"#f4f7fb", white:"#ffffff", card:"#ffffff",
  border:"#e2e8f0", border2:"#cbd5e1",
  text:"#1e293b", text2:"#475569", muted:"#94a3b8",
  blue:"#2563eb", blue2:"#1d4ed8", blueL:"#eff6ff", blueM:"#dbeafe",
  green:"#16a34a", greenL:"#f0fdf4",
  gold:"#d97706", goldL:"#fffbeb",
  red:"#dc2626", redL:"#fef2f2",
  purple:"#7c3aed", purpleL:"#f5f3ff",
  slate:"#64748b", whats:"#25D366",
};

/* ══════ DADOS ══════ */
const AREAS=[
  {id:"trabalhista",    label:"Trabalhista",   icon:"⚖️", cor:"#dc2626"},
  {id:"previdenciario", label:"Previdenciário", icon:"🛡️",cor:"#2563eb"},
  {id:"civel",          label:"Cível",          icon:"📋", cor:"#16a34a"},
  {id:"familia",        label:"Família",        icon:"🏠", cor:"#d97706"},
  {id:"criminal",       label:"Criminal",       icon:"🔒", cor:"#7c3aed"},
  {id:"tributario",     label:"Tributário",     icon:"💼", cor:"#0891b2"},
  {id:"empresarial",    label:"Empresarial",    icon:"🏛️",cor:"#0f766e"},
  {id:"consumidor",     label:"Consumidor",     icon:"🛒", cor:"#ea580c"},
];
const OAB_T={
  trabalhista:{min:20,max:35,sug:30,h:350,desc:"Art. 7º, XXIX CF + Tabela OAB"},
  previdenciario:{min:20,max:30,sug:25,h:300,desc:"Tabela OAB + Lei 8.213/91"},
  civel:{min:10,max:20,sug:15,h:400,desc:"Tabela OAB + CPC/2015"},
  familia:{min:10,max:20,sug:15,h:350,desc:"Tabela OAB + CC/2002"},
  criminal:{min:0,max:0,sug:0,h:500,desc:"Valor livre — art. 22 Lei 8.906/94"},
  tributario:{min:10,max:20,sug:15,h:450,desc:"Tabela OAB + CTN"},
  empresarial:{min:10,max:20,sug:15,h:450,desc:"Tabela OAB + CC/2002"},
  consumidor:{min:10,max:20,sug:15,h:300,desc:"Tabela OAB + CDC"},
};
const COMPLEXIDADES=[
  {id:"simples",label:"Simples",sub:"×1.0",mult:1.0,cor:"#16a34a"},
  {id:"media",  label:"Média",  sub:"×1.3",mult:1.3,cor:"#d97706"},
  {id:"alta",   label:"Alta",   sub:"×1.7",mult:1.7,cor:"#ea580c"},
  {id:"urgente",label:"Urgente",sub:"×2.0",mult:2.0,cor:"#dc2626"},
];
const FASES=[
  {id:"consulta",label:"Consulta"},{id:"extrajudicial",label:"Extrajudicial"},
  {id:"1grau",label:"1º Grau"},{id:"2grau",label:"2º Grau"},
  {id:"superior",label:"Tribunais"},{id:"execucao",label:"Execução"},
];

/* ══════ UTILS ══════ */
const fmt    =v=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(v||0);
const fmtK   =v=>v>=1000?`R$${(v/1000).toFixed(0)}k`:fmt(v);
const parseBRL=s=>parseFloat(String(s||"").replace(/\./g,"").replace(",","."))||0;
const uid    =()=>Math.random().toString(36).slice(2,9);
const dataBr =d=>d?new Date(d).toLocaleDateString("pt-BR"):"—";
const hoje   =()=>new Date().toISOString().split("T")[0];
const LS={
  get:(k,d)=>{try{const v=localStorage.getItem("hf3_"+k);return v?JSON.parse(v):d;}catch{return d;}},
  set:(k,v)=>{try{localStorage.setItem("hf3_"+k,JSON.stringify(v));}catch{}},
};

/* ══════ DOWNLOAD HELPERS (CORRIGIDOS) ══════ */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 800);
}

// Em vez de gerar um arquivo HTML falso para download, aciona a impressão nativa em PDF
// Substitua a função imprimirPropostaPDF inteira por esta:
function imprimirPropostaPDF(htmlContent) {
  const printFrame = document.createElement('iframe');
  printFrame.style.cssText = 'position:fixed; right:0; bottom:0; width:0; height:0; border:0; z-index:-1;';
  document.body.appendChild(printFrame);
  printFrame.contentDocument.write(htmlContent);
  printFrame.contentDocument.close();
  
  // Aguarda o conteúdo renderizar e chama a janela nativa de impressão/PDF
  setTimeout(() => { 
    printFrame.contentWindow.focus();
    printFrame.contentWindow.print(); 
    // Remove o frame invisível após a impressão
    setTimeout(() => document.body.removeChild(printFrame), 1000);
  }, 800);
}
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (isMobile) {
    const printFrame = document.createElement('iframe');
    printFrame.style.cssText = 'position:fixed; right:0; bottom:0; width:0; height:0; border:0;';
    document.body.appendChild(printFrame);
    printFrame.contentDocument.write(htmlContent);
    printFrame.contentDocument.close();
    printFrame.contentWindow.focus();
    setTimeout(() => { printFrame.contentWindow.print(); document.body.removeChild(printFrame); }, 500);
  } else {
    const janela = window.open('', '_blank', 'width=800,height=900');
    if (!janela) return alert("Desative o bloqueador de pop-ups.");
    janela.document.write(htmlContent); janela.document.close(); janela.focus();
    setTimeout(() => { janela.print(); janela.close(); }, 500);
  }
}

function abrirWA(msg) {
  const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (isMobile) {
    window.location.href = url;
  } else {
    window.open(url, "_blank", "noopener noreferrer");
  }
}

function copiarMsgClip(msg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(msg).then(() => alert("✓ Mensagem copiada! Cole onde quiser."));
  } else {
    const ta = document.createElement("textarea");
    ta.value = msg; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand("copy"); alert("✓ Copiado!"); } catch (e) { alert("Erro ao copiar."); }
    document.body.removeChild(ta);
  }
}

/* ══════ DOCUMENTOS ══════ */
function gerarContrato(f,r,s){
  const dt=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  const parc=parseInt(f.parcelas)||1, par1=fmt(r.liq/parc);
  const aL=AREAS.find(a=>a.id===f.area)?.label||f.area||"[ÁREA]";
  let hon="";
  if(f.tipoHonorario==="prolabore") hon=`Os honorários são fixados na modalidade pro labore no valor de ${fmt(r.liq)}, independentemente do resultado.`;
  else if(f.tipoHonorario==="percentual") hon=`Os honorários são fixados na modalidade ad exitum: ${f.percentualExito||OAB_T[f.area]?.sug||15}% sobre o benefício econômico obtido (${fmt(parseBRL(f.valorCausa))}), totalizando ${fmt(r.liq)}.`;
  else hon=`Honorários mistos: (i) pro labore de ${fmt(parseBRL(f.valorFixoMisto))} e (ii) ad exitum de ${f.percentualMisto||10}% sobre o benefício econômico obtido.`;
  return `CONTRATO DE PRESTAÇÃO DE SERVIÇOS ADVOCATÍCIOS
Lei n.º 8.906/94 · CPC/2015 · CC/2002 · Código de Ética OAB — 2025

CONTRATADO(A): ${f.advogado||"[ADVOGADO]"}${s.nomeEscritorio?", "+s.nomeEscritorio:""}, OAB n.º ${f.oab||"[OAB]"}.
CONTRATANTE: ${f.cliente||"[CLIENTE]"}, CPF/CNPJ: ${f.cpfCnpj||"[CPF/CNPJ]"}.

CLÁUSULA 1ª — OBJETO: Prestação de serviços jurídicos na área de Direito ${aL}. Obrigação de meio (art. 32 Código de Ética OAB).

CLÁUSULA 2ª — HONORÁRIOS: ${hon} Natureza alimentar (art. 85 §14 CPC · art. 24 Lei 8.906/94). Sucumbência pertence ao advogado (art. 85 CPC · art. 23 Lei 8.906/94).

CLÁUSULA 3ª — PAGAMENTO: ${parc>1?`${parc} parcelas de ${par1}.`:`À vista: ${fmt(r.liq)}.`} Inadimplemento >15 dias: multa 2% + juros 1% a.m. Reajuste anual INPC.

CLÁUSULA 4ª — DESPESAS: Custas e diligências são de responsabilidade do CONTRATANTE.

CLÁUSULA 5ª — SIGILO: Nos termos do art. 34 VII da Lei n.º 8.906/94.

CLÁUSULA 6ª — LGPD: Dados tratados conforme Lei n.º 13.709/2018.

CLÁUSULA 7ª — FORO: ${s.enderecoEscritorio||"[CIDADE]"}. Título executivo extrajudicial (art. 784 III CPC).

${s.enderecoEscritorio||"[Cidade]"}, ${dt}.

_______________________________     _______________________________
${f.advogado||"CONTRATADO(A)"}           ${f.cliente||"CONTRATANTE"}
OAB n.º ${f.oab||"[OAB]"}

_______________________________     _______________________________
TESTEMUNHA 1 — CPF:                  TESTEMUNHA 2 — CPF:`;
}
function gerarProcuracao(f,s){
  const dt=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  const aL=AREAS.find(a=>a.id===f.area)?.label||"[ÁREA]";
  return `INSTRUMENTO PARTICULAR DE PROCURAÇÃO AD JUDICIA ET EXTRA

OUTORGANTE: ${f.cliente||"[CLIENTE]"}, CPF/CNPJ n.º ${f.cpfCnpj||"[CPF/CNPJ]"}.
OUTORGADO(A): ${f.advogado||"[ADVOGADO]"}, OAB n.º ${f.oab||"[OAB]"}${s.nomeEscritorio?", "+s.nomeEscritorio:""}${f.email?", "+f.email:""}${f.telefone?", "+f.telefone:""}.

PODERES: Ad judicia et extra para representar perante STF, STJ, TST, TRFs em matéria de Direito ${aL}. Poderes para transigir, desistir, renunciar, firmar acordos, receber quitação, confessar, interpor recursos, requerer tutelas de urgência, substabelecer.

${s.enderecoEscritorio||"[Cidade]"}, ${dt}.
_______________________________
${f.cliente||"OUTORGANTE"}`;
}
function gerarHipo(f,s){
  const dt=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  return `DECLARAÇÃO DE HIPOSSUFICIÊNCIA ECONÔMICA
Art. 98–102 CPC · Art. 4º Lei 1.060/50

Eu, ${f.cliente||"[CLIENTE]"}, CPF/CNPJ n.º ${f.cpfCnpj||"[CPF/CNPJ]"}, DECLARO, sob penas da lei (art. 299 CP), que não possuo condições de arcar com custas processuais sem prejuízo do sustento próprio e familiar. Requeiro a concessão da GRATUIDADE DE JUSTIÇA (arts. 98–102 CPC).

${s.enderecoEscritorio||"[Cidade]"}, ${dt}.
_______________________________
${f.cliente||"DECLARANTE"}`;
}

/* ══════ UI ATOMS ══════ */
function Card({children,style={},accent}){
  return <div style={{background:T.card,borderRadius:14,border:`1px solid ${accent?accent+"33":T.border}`,padding:"18px 20px",boxShadow:"0 1px 6px rgba(0,0,0,.05)",...style}}>{children}</div>;
}
function Lbl({children}){
  return <label style={{display:"block",fontSize:11,fontWeight:600,color:T.slate,textTransform:"uppercase",letterSpacing:".07em",marginBottom:6}}>{children}</label>;
}
function FInput({label,value,onChange,placeholder,prefix,suffix,type="text",hint,readonly,rows}){
  const [f,setF]=useState(false);
  const base={width:"100%",boxSizing:"border-box",border:`1.5px solid ${f?T.blue:T.border}`,borderRadius:9,fontSize:14,color:T.text,background:readonly?"#f8fafc":T.white,outline:"none",fontFamily:"inherit",transition:"border-color .2s"};
  return(
    <div>
      {label&&<Lbl>{label}</Lbl>}
      <div style={{position:"relative"}}>
        {prefix&&<span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:T.muted,fontSize:13,fontWeight:600,pointerEvents:"none",zIndex:1}}>{prefix}</span>}
        {rows
          ?<textarea value={value} onChange={onChange} placeholder={placeholder} readOnly={readonly} rows={rows} style={{...base,padding:"10px 12px",resize:"vertical"}} onFocus={()=>setF(true)} onBlur={()=>setF(false)}/>
          :<input type={type} value={value} onChange={onChange} placeholder={placeholder} readOnly={readonly} style={{...base,padding:prefix?"10px 12px 10px 28px":suffix?"10px 28px 10px 12px":"10px 12px"}} onFocus={()=>setF(true)} onBlur={()=>setF(false)}/>
        }
        {suffix&&<span style={{position:"absolute",right:11,top:"50%",transform:"translateY(-50%)",color:T.muted,fontSize:12,fontWeight:600,pointerEvents:"none"}}>{suffix}</span>}
      </div>
      {hint&&<span style={{fontSize:10,color:T.muted,marginTop:3,display:"block"}}>{hint}</span>}
    </div>
  );
}
function MInput({label,value,onChange,hint}){
  const [raw,setRaw]=useState(value||"");
  const [f,setF]=useState(false);
  useEffect(()=>{ if(!f) setRaw(value||""); },[value,f]);
  const commit=()=>{
    setF(false);
    const n=parseBRL(raw);
    const v=n?n.toLocaleString("pt-BR",{minimumFractionDigits:2}):"";
    setRaw(v); onChange(v);
  };
  return(
    <div>
      {label&&<Lbl>{label}</Lbl>}
      <div style={{position:"relative"}}>
        <span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:T.muted,fontSize:13,fontWeight:600,pointerEvents:"none",zIndex:1}}>R$</span>
        <input
          inputMode="decimal" enterKeyHint="done"
          value={raw}
          onChange={e=>setRaw(e.target.value.replace(/[^0-9.,]/g,""))}
          onFocus={()=>{setF(true);const n=parseBRL(raw);setRaw(n?String(n):"");}}
          onBlur={commit}
          onKeyDown={e=>e.key==="Enter"&&e.currentTarget.blur()}
          style={{width:"100%",boxSizing:"border-box",padding:"12px 12px 12px 30px",border:`1.5px solid ${f?T.blue:T.border}`,borderRadius:9,fontSize:16,color:T.text,background:T.white,outline:"none",fontFamily:"inherit",transition:"border-color .2s"}}
        />
      </div>
      {hint&&<span style={{fontSize:10,color:T.muted,marginTop:3,display:"block"}}>{hint}</span>}
    </div>
  );
}
function NInput({label,value,onChange,suffix,hint,decimal}){
  const [f,setF]=useState(false);
  return(
    <div>
      {label&&<Lbl>{label}</Lbl>}
      <div style={{position:"relative"}}>
        <input
          inputMode={decimal?"decimal":"numeric"} enterKeyHint="done"
          type="text" value={value} onChange={onChange}
          onFocus={()=>setF(true)}
          onBlur={()=>setF(false)}
          onKeyDown={e=>e.key==="Enter"&&e.currentTarget.blur()}
          style={{width:"100%",boxSizing:"border-box",padding:suffix?"12px 28px 12px 12px":"12px",border:`1.5px solid ${f?T.blue:T.border}`,borderRadius:9,fontSize:16,color:T.text,background:T.white,outline:"none",fontFamily:"inherit",transition:"border-color .2s"}}
        />
        {suffix&&<span style={{position:"absolute",right:11,top:"50%",transform:"translateY(-50%)",color:T.muted,fontSize:12,fontWeight:600,pointerEvents:"none"}}>{suffix}</span>}
      </div>
      {hint&&<span style={{fontSize:10,color:T.muted,marginTop:3,display:"block"}}>{hint}</span>}
    </div>
  );
}
function Chip({label,icon,sub,active,onClick,cor}){
  return(
    <button onClick={onClick} style={{padding:"9px 5px",border:`2px solid ${active?(cor||T.blue):T.border}`,borderRadius:10,background:active?(cor||T.blue)+"15":T.white,cursor:"pointer",textAlign:"center",transition:"all .2s",display:"flex",flexDirection:"column",alignItems:"center",gap:2,minWidth:0}}>
      {icon&&<span style={{fontSize:14}}>{icon}</span>}
      <span style={{fontSize:10,fontWeight:active?700:500,color:active?T.text:T.text2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",maxWidth:"100%",display:"block"}}>{label}</span>
      {sub&&<span style={{fontSize:9,color:active?(cor||T.blue):T.muted}}>{sub}</span>}
    </button>
  );
}
function Btn({children,onClick,v="primary",full,sm,disabled}){
  const m={
    primary:{bg:T.blue,col:"#fff",bd:"none"},
    green:{bg:T.green,col:"#fff",bd:"none"},
    gold:{bg:T.gold,col:"#fff",bd:"none"},
    purple:{bg:T.purple,col:"#fff",bd:"none"},
    outline:{bg:"transparent",col:T.blue,bd:`1.5px solid ${T.blue}`},
    ghost:{bg:"transparent",col:T.slate,bd:`1.5px solid ${T.border}`},
    danger:{bg:T.redL,col:T.red,bd:`1.5px solid ${T.red}44`},
    whats:{bg:T.whats,col:"#fff",bd:"none"},
  };
  const s=m[v]||m.primary;
  return <button onClick={onClick} disabled={disabled} style={{padding:sm?"7px 14px":"12px 20px",background:s.bg,color:s.col,border:s.bd,borderRadius:10,fontSize:sm?11:13,fontWeight:700,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.4:1,fontFamily:"inherit",width:full?"100%":"auto",transition:"opacity .15s"}} onMouseEnter={e=>!disabled&&(e.currentTarget.style.opacity=".83")} onMouseLeave={e=>!disabled&&(e.currentTarget.style.opacity="1")}>{children}</button>;
}
function Hr(){return <div style={{height:1,background:T.border,margin:"14px 0"}}/>;}
function Badge({c,bg,children}){return <span style={{background:bg||T.blueL,color:c||T.blue,fontSize:10,fontWeight:700,padding:"3px 9px",borderRadius:20}}>{children}</span>;}
function Toggle({label,checked,onChange,sub}){
  return(
    <div onClick={()=>onChange(!checked)} style={{display:"flex",alignItems:"flex-start",gap:10,cursor:"pointer",padding:"10px 12px",borderRadius:9,border:`1.5px solid ${checked?T.green+"55":T.border}`,background:checked?T.greenL:T.white,transition:"all .2s",marginBottom:4}}>
      <div style={{width:18,height:18,borderRadius:4,border:`2px solid ${checked?T.green:T.border}`,background:checked?T.green:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,transition:"all .2s"}}>
        {checked&&<span style={{color:"#fff",fontSize:11,fontWeight:900,lineHeight:1}}>✓</span>}
      </div>
      <div><p style={{margin:0,fontSize:12,color:T.text,fontWeight:checked?600:400}}>{label}</p>{sub&&<p style={{margin:0,fontSize:10,color:T.muted}}>{sub}</p>}</div>
    </div>
  );
}

/* ══════ CONSTANTES ══════ */
const FORM0={advogado:"",oab:"",email:"",telefone:"",cliente:"",cpfCnpj:"",clienteId:null,area:"",fase:"",complexidade:"media",tipoHonorario:"",tipoProLabore:"hora",qtd:"",valorUnit:"",percentualExito:"",valorCausa:"",valorFixoMisto:"",percentualMisto:"",desconto:"0",parcelas:"1",notas:"",gerarContrato:false,gerarProcuracao:false,gerarHipo:false};
const SET0={nomeEscritorio:"",cnpj:"",enderecoEscritorio:"",rodape:"Proposta válida por 30 dias.",logo:null};

/* ══════ MODAL DE COMPARTILHAMENTO ══════ */
function ModalShare({titulo,msg,pdfHtml,csvData,csvNome,docs,onClose}){
  const baixarPDF=()=>{
    if(!pdfHtml) return;
    imprimirPropostaPDF(pdfHtml); // Correção aplicada aqui!
  };
  const baixarCSV=()=>{
    if(!csvData) return;
    const blob=new Blob([csvData],{type:"text/csv;charset=utf-8;"});
    downloadBlob(blob, csvNome||"proposta.csv");
  };
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:9999,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div style={{background:T.white,width:"100%",maxWidth:480,borderRadius:"20px 20px 0 0",padding:"20px 20px 32px",boxShadow:"0 -4px 40px rgba(0,0,0,.15)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{margin:0,color:T.text,fontSize:15,fontWeight:700}}>📤 {titulo}</h3>
          <button onClick={onClose} style={{background:"none",border:"none",color:T.muted,fontSize:24,cursor:"pointer",lineHeight:1}}>×</button>
        </div>
        {msg&&(
          <div style={{background:"#f8fafc",borderRadius:10,padding:"10px 12px",marginBottom:14,maxHeight:120,overflowY:"auto",border:`1px solid ${T.border}`}}>
            <pre style={{margin:0,fontFamily:"inherit",fontSize:11,color:T.text2,whiteSpace:"pre-wrap",lineHeight:1.7}}>{msg}</pre>
          </div>
        )}
        <div style={{display:"flex",flexDirection:"column",gap:9}}>
          {msg&&<button onClick={()=>{abrirWA(msg);onClose();}} style={{padding:"14px",background:T.whats,color:"#fff",border:"none",borderRadius:12,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:12,justifyContent:"center"}}><span style={{fontSize:22}}>💬</span> Enviar pelo WhatsApp</button>}
          {msg&&<button onClick={()=>copiarMsgClip(msg)} style={{padding:"13px",background:T.white,color:T.text,border:`1.5px solid ${T.border}`,borderRadius:12,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:12,justifyContent:"center"}}><span style={{fontSize:22}}>📋</span> Copiar mensagem</button>}
          {pdfHtml&&<button onClick={baixarPDF} style={{padding:"13px",background:T.blueL,color:T.blue,border:`1.5px solid ${T.blueM}`,borderRadius:12,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:12,justifyContent:"center"}}><span style={{fontSize:22}}>🖨️</span> Baixar / Imprimir PDF</button>}
          {csvData&&<button onClick={baixarCSV} style={{padding:"13px",background:T.greenL,color:T.green,border:`1.5px solid ${T.green}44`,borderRadius:12,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:12,justifyContent:"center"}}><span style={{fontSize:22}}>📊</span> Baixar Excel/CSV</button>}
          {docs&&docs.length>0&&(
            <div style={{display:"flex",gap:7,flexWrap:"wrap",paddingTop:4}}>
              {docs.map((d,i)=>(
                <button key={i} onClick={()=>{downloadBlob(new Blob([d.conteudo],{type:"text/plain;charset=utf-8;"}),d.nome+".txt");}} style={{padding:"9px 13px",background:T.goldL,border:`1px solid ${T.gold}44`,borderRadius:9,cursor:"pointer",fontSize:11,fontWeight:600,color:T.text,fontFamily:"inherit"}}>
                  ⬇️ {d.nome}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════ MODAL DOC (visualizar + baixar) ══════ */
function ModalDoc({titulo,conteudo,onClose}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:9998,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"16px",overflowY:"auto"}}>
      <div style={{background:T.white,borderRadius:16,width:"100%",maxWidth:640,padding:"22px",boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <h3 style={{margin:0,color:T.text,fontSize:14}}>{titulo}</h3>
          <button onClick={onClose} style={{background:"none",border:"none",color:T.muted,fontSize:22,cursor:"pointer",lineHeight:1}}>×</button>
        </div>
        <pre style={{whiteSpace:"pre-wrap",fontFamily:"'Courier New',monospace",fontSize:11,color:T.text2,lineHeight:1.8,background:"#f8fafc",border:`1px solid ${T.border}`,borderRadius:8,padding:"14px",maxHeight:"55vh",overflowY:"auto"}}>{conteudo}</pre>
        <div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>
          <Btn v="primary" onClick={()=>downloadBlob(new Blob([conteudo],{type:"text/plain;charset=utf-8;"}),titulo.replace(/ /g,"_")+".txt")}>⬇️ Baixar TXT</Btn>
          <Btn v="outline" onClick={()=>copiarMsgClip(conteudo)}>📋 Copiar</Btn>
          <Btn v="ghost"   onClick={()=>abrirWA(conteudo.slice(0,2000))}>💬 WhatsApp</Btn>
          <Btn v="ghost"   onClick={onClose}>Fechar</Btn>
        </div>
      </div>
    </div>
  );
}

/* ══════ PREVIEW PROPOSTA ══════ */
function PreviewProp({f,r,p,p1,m,sett}){
  const aL=AREAS.find(a=>a.id===f.area)?.label||f.area;
  const fL=FASES.find(x=>x.id===f.fase)?.label||f.fase;
  const linhas=[
    f.tipoHonorario!=="percentual"&&["Pro Labore",fmt(r.pl*m)],
    f.tipoHonorario!=="prolabore"&&["Honorários de Êxito",fmt(r.pct*m)],
    ["Multiplicador",`×${m.toFixed(1)}`],["Honorários Brutos",fmt(r.bruto)],
    parseFloat(f.desconto)>0&&["Desconto",`−${f.desconto}% (${fmt(r.desc)})`],
  ].filter(Boolean);
  return(
    <div id="preview-prop">
      <div style={{borderBottom:`3px solid ${T.blue}`,paddingBottom:14,marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:10,minWidth:0}}>
          {sett.logo&&<img src={sett.logo} alt="logo" style={{maxHeight:42,maxWidth:110,objectFit:"contain",borderRadius:5,flexShrink:0}}/>}
          <div>{sett.nomeEscritorio&&<p style={{margin:"0 0 1px",fontSize:11,fontWeight:700,color:T.blue}}>{sett.nomeEscritorio}</p>}<p style={{margin:0,fontSize:15,fontWeight:800,color:T.text}}>PROPOSTA DE HONORÁRIOS</p><p style={{margin:"2px 0 0",fontSize:10,color:T.muted}}>HonorFácil · {dataBr(new Date())}</p></div>
        </div>
        <div style={{textAlign:"right",fontSize:11,color:T.text2,lineHeight:1.9,flexShrink:0}}><strong>{f.advogado||"Adv."}</strong><br/>OAB {f.oab||"—"}<br/>{f.email&&<>{f.email}<br/></>}{f.telefone}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
        <div style={{background:T.blueL,borderRadius:9,padding:"11px 13px",border:`1px solid ${T.blueM}`}}>
          <p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:T.blue,textTransform:"uppercase"}}>Cliente</p>
          <p style={{margin:0,fontSize:13,fontWeight:700,color:T.text}}>{f.cliente||"—"}</p>
          {f.cpfCnpj&&<p style={{margin:"1px 0 0",fontSize:11,color:T.text2}}>{f.cpfCnpj}</p>}
        </div>
        <div style={{background:"#f8fafc",borderRadius:9,padding:"11px 13px",border:`1px solid ${T.border}`}}>
          <p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:T.slate,textTransform:"uppercase"}}>Serviço</p>
          <p style={{margin:0,fontSize:12,fontWeight:700,color:T.text}}>{AREAS.find(a=>a.id===f.area)?.icon||""} Advocacia {aL||"—"}</p>
          {fL&&<p style={{margin:"1px 0 0",fontSize:11,color:T.text2}}>{fL}</p>}
        </div>
      </div>
      <div style={{border:`1px solid ${T.border}`,borderRadius:10,overflow:"hidden",marginBottom:10}}>
        {linhas.map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"9px 13px",borderBottom:`1px solid ${T.border}`,background:T.white}}>
            <span style={{fontSize:12,color:T.text2}}>{k}</span><span style={{fontSize:12,fontWeight:600,color:T.text}}>{v}</span>
          </div>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",padding:"13px",background:T.blueL}}>
          <span style={{fontSize:14,fontWeight:800,color:T.text}}>TOTAL</span>
          <span style={{fontSize:20,fontWeight:900,color:T.blue}}>{fmt(r.liq)}</span>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",padding:"8px 13px",background:"#f8fafc"}}>
          <span style={{fontSize:11,color:T.muted}}>Pagamento</span>
          <span style={{fontSize:12,fontWeight:700,color:T.text}}>{p}× de {fmt(p1)}</span>
        </div>
      </div>
      {f.notas&&<div style={{background:T.goldL,borderRadius:8,padding:"9px 12px",border:`1px solid ${T.gold}33`,marginBottom:8}}><p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:T.gold,textTransform:"uppercase"}}>Observações</p><p style={{margin:0,fontSize:11,color:T.text2,lineHeight:1.7}}>{f.notas}</p></div>}
      <p style={{textAlign:"center",margin:0,fontSize:9,color:T.muted,paddingTop:8}}>{sett.rodape||""} · HonorFácil</p>
    </div>
  );
}

/* ══════ APP ══════ */
export default function App(){
  /* estado */
  const [onb,setOnb]             = useState(()=>!LS.get("onb",false));
  const [tela,setTela]           = useState("calc");
  const [modalProp,setModalProp] = useState(false);
  const [step,setStep]           = useState(1);
  const [form,setForm]           = useState(FORM0);
  const [sett,setSett]           = useState(()=>LS.get("settings",SET0));
  const [hist,setHist]           = useState(()=>LS.get("hist",[]));
  const [recs,setRecs]           = useState(()=>LS.get("recs",[]));
  const [clientes,setClientes]   = useState(()=>LS.get("clientes",[]));
  const [contas,setContas]       = useState(()=>LS.get("contas",[]));   // módulo finanças
  const [transacoes,setTransacoes]=useState(()=>LS.get("trans",[]));
  const [shareData,setShareData] = useState(null);
  const [docView,setDocView]     = useState(null);
  const [propVis,setPropVis]     = useState(null);
  const [contratoModal,setContratoModal]=useState(null);
  const [iaPanel,setIaPanel]     = useState(false);
  const [iaResult,setIaResult]   = useState(null);
  const [iaLoading,setIaLoading] = useState(false);
  const [iaErr,setIaErr]         = useState("");
  const [chatMsgs,setChatMsgs]   = useState([]);
  const [chatInput,setChatInput] = useState("");
  const [chatLoading,setChatLoading]=useState(false);
  const [chatFile,setChatFile]   = useState(null);
  const [dadosPgto,setDadosPgto] = useState(()=>LS.get("pgto",{tipo:"pix",pix:"",banco:"",agencia:"",conta:"",cpfPgto:"",titular:""}));
  const fileRef=useRef(); const chatEndRef=useRef(); const logoRef=useRef(); const contaImgRef=useRef();

  /* persistência */
  useEffect(()=>LS.set("settings",sett),[sett]);
  useEffect(()=>LS.set("hist",hist),[hist]);
  useEffect(()=>LS.set("recs",recs),[recs]);
  useEffect(()=>LS.set("clientes",clientes),[clientes]);
  useEffect(()=>LS.set("contas",contas),[contas]);
  useEffect(()=>LS.set("trans",transacoes),[transacoes]);
  useEffect(()=>LS.set("pgto",dadosPgto),[dadosPgto]);

  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setSt=(k,v)=>setSett(s=>({...s,[k]:v}));
  const oab=OAB_T[form.area]||{min:10,max:20,sug:15,h:350};
  const mult=COMPLEXIDADES.find(c=>c.id===form.complexidade)?.mult||1;

  const calcRes=useCallback((f,m,o)=>{
    let pl=0,pct=0;
    if(f.tipoHonorario==="prolabore"){const q=parseFloat(f.qtd)||0,u=parseBRL(f.valorUnit);pl=f.tipoProLabore==="fixo"?u:q*u;}
    else if(f.tipoHonorario==="percentual"){pct=parseBRL(f.valorCausa)*((parseFloat(f.percentualExito)||o.sug)/100);}
    else if(f.tipoHonorario==="misto"){pl=parseBRL(f.valorFixoMisto);pct=parseBRL(f.valorCausa)*((parseFloat(f.percentualMisto)||Math.round(o.sug/2))/100);}
    const bruto=(pl+pct)*m,desc=bruto*((parseFloat(f.desconto)||0)/100);
    return{pl,pct,bruto,desc,liq:bruto-desc};
  },[]);

  const res=calcRes(form,mult,oab);
  const parc=parseInt(form.parcelas)||1;
  const par1=res.liq/parc;
  const hj=hoje();
  const atrasados=recs.filter(r=>r.status==="atrasado"||(r.status==="pendente"&&r.vencimento<hj));

  /* ── GERAR PROPOSTA ── */
  const gerarProposta=()=>{
    const r=calcRes(form,mult,oab);
    const ent={id:uid(),data:new Date().toISOString(),form:{...form},res:r,parcelas:parc,parcela:par1,mult,
      contrato:form.gerarContrato?gerarContrato(form,r,sett):"",
      procuracao:form.gerarProcuracao?gerarProcuracao(form,sett):"",
      hipo:form.gerarHipo?gerarHipo(form,sett):"",
    };
    setHist(h=>[ent,...h]);
    if(r.liq>0){
      const novos=[];
      for(let i=0;i<parc;i++){const d=new Date();d.setMonth(d.getMonth()+i);novos.push({id:uid(),propostaId:ent.id,cliente:form.cliente,area:form.area,parcela:i+1,total:parc,valor:par1,vencimento:d.toISOString().split("T")[0],status:"pendente"});}
      setRecs(r=>([...r,...novos]));
    }
    setStep(4);
    setTimeout(()=>setContratoModal(ent),700);
  };

  /* ── BUILDERS DE CONTEÚDO ── */
  const buildPdfHtml=(f,r,p,p1,m)=>{
    const aL=AREAS.find(a=>a.id===f.area)?.label||f.area;
    const fL=FASES.find(x=>x.id===f.fase)?.label||f.fase;
    const rows=[
      f.tipoHonorario!=="percentual"?`<tr><td class="lt">Pro Labore</td><td class="rt">${fmt(r.pl*m)}</td></tr>`:"",
      f.tipoHonorario!=="prolabore"?`<tr><td class="lt">Honorários de Êxito</td><td class="rt">${fmt(r.pct*m)}</td></tr>`:"",
      `<tr><td class="lt">Honorários Brutos (×${m.toFixed(1)})</td><td class="rt">${fmt(r.bruto)}</td></tr>`,
      parseFloat(f.desconto)>0?`<tr><td class="lt">Desconto ${f.desconto}%</td><td class="rt" style="color:#dc2626">−${fmt(r.desc)}</td></tr>`:"",
    ].join("");
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Proposta HonorFácil</title> <style>*{box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;margin:0;background:#fff;color:#1e293b;font-size:14px} .w{max-width:680px;margin:0 auto;padding:36px 48px} .hdr{display:flex;justify-content:space-between;padding-bottom:18px;margin-bottom:22px;border-bottom:3px solid #2563eb} h1{margin:0 0 3px;font-size:19px;font-weight:800;color:#1e293b}.sub{color:#94a3b8;font-size:11px} .rc{text-align:right;font-size:11px;color:#475569;line-height:2} .g2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px} .sec{background:#eff6ff;border-radius:9px;padding:12px 14px;border:1px solid #dbeafe} .stag{font-size:9px;font-weight:700;color:#2563eb;text-transform:uppercase;letter-spacing:.1em;display:block;margin-bottom:3px} table{width:100%;border-collapse:collapse} td{padding:9px 0;border-bottom:1px solid #f1f5f9} .lt{color:#64748b;font-size:13px}.rt{text-align:right;font-weight:600;font-size:13px} .tot td{font-size:16px;font-weight:800;border-top:2px solid #1e293b;padding-top:13px} .tot .r{text-align:right;color:#2563eb;font-size:22px} .pgto td{padding-top:6px;font-size:12px;color:#64748b} .nota{margin-top:18px;padding:12px;background:#fffbeb;border-radius:8px;border:1px solid #fde68a} .foot{margin-top:22px;text-align:center;font-size:10px;color:#94a3b8;padding-top:14px;border-top:1px solid #e2e8f0} @media print{.w{padding:24px 32px}}</style> </head><body><div class="w"> <div class="hdr"><div> ${sett.logo?`<img src="${sett.logo}" style="max-height:44px;border-radius:5px;display:block;margin-bottom:8px">`:""} ${sett.nomeEscritorio?`<p style="margin:0 0 2px;font-size:12px;font-weight:700;color:#2563eb">${sett.nomeEscritorio}</p>`:""} <h1>PROPOSTA DE HONORÁRIOS</h1><p class="sub">Emitida em ${new Date().toLocaleDateString("pt-BR")} · HonorFácil</p> </div><div class="rc"><strong>${f.advogado||"Advogado(a)"}</strong><br>OAB ${f.oab||"—"}<br>${f.email||""}<br>${f.telefone||""}</div></div> <div class="g2"> <div class="sec"><span class="stag">Cliente</span><strong>${f.cliente||"—"}</strong>${f.cpfCnpj?`<br><span style="font-size:11px;color:#64748b">${f.cpfCnpj}</span>`:""}</div> <div class="sec"><span class="stag">Serviço</span><strong>Advocacia ${aL||"—"}</strong>${fL?`<br><span style="font-size:11px;color:#64748b">${fL}</span>`:""}<br><span style="font-size:11px;color:#64748b">Complexidade: ${f.complexidade}</span></div> </div> <table><tbody>${rows} <tr class="tot"><td>TOTAL DOS HONORÁRIOS</td><td class="r">${fmt(r.liq)}</td></tr> <tr class="pgto"><td>Forma de pagamento</td><td style="text-align:right;font-weight:700">${p}× de ${fmt(p1)}</td></tr> </tbody></table> ${f.notas?`<div class="nota"><p style="margin:0 0 3px;font-size:9px;font-weight:700;color:#d97706;text-transform:uppercase">Observações</p><p style="margin:0;font-size:12px;line-height:1.7;color:#475569">${f.notas}</p></div>`:""} <div class="foot">${sett.rodape?`<p>${sett.rodape}</p>`:""}HonorFácil · Calculadora Profissional de Honorários</div> </div></body></html>`;
  };

  const buildCSV=(f,r,p,p1)=>{
    const aL=AREAS.find(a=>a.id===f.area)?.label||f.area;
    const rows=[["PROPOSTA DE HONORÁRIOS — HonorFácil"],[""],[f.advogado],[f.oab],[f.email],[f.telefone],[""],[f.cliente],[f.cpfCnpj],[aL],[f.complexidade],[""],[f.tipoHonorario],["Total",fmt(r.liq)],[`${p}x`,fmt(p1)],["Obs",f.notas||""]];
    return "\uFEFF"+rows.map(r=>r.map(c=>`"${String(c||"").replace(/"/g,'""')}"`).join(";")).join("\r\n");
  };

  const buildMsg=(f,r,p,p1)=>`*PROPOSTA DE HONORÁRIOS*\n${sett.nomeEscritorio?sett.nomeEscritorio+"\n":""}Adv.: ${f.advogado} | OAB ${f.oab}\nCliente: ${f.cliente} · ${AREAS.find(a=>a.id===f.area)?.label||f.area}\nValor: ${fmt(r.liq)}${p>1?` (${p}× de ${fmt(p1)})`:""}\n_HonorFácil_`;

  const abrirShare=(ent)=>setShareData({
    titulo:"Compartilhar Proposta",
    msg:buildMsg(ent.form,ent.res,ent.parcelas,ent.parcela),
    pdfHtml:buildPdfHtml(ent.form,ent.res,ent.parcelas,ent.parcela,ent.mult),
    csvData:buildCSV(ent.form,ent.res,ent.parcelas,ent.parcela),
    csvNome:`honorarios_${(ent.form.cliente||"prop").replace(/\s+/g,"_")}.csv`,
    docs:[
      ent.contrato&&{nome:"Contrato_Honorarios",conteudo:ent.contrato},
      ent.procuracao&&{nome:"Procuracao",conteudo:ent.procuracao},
      ent.hipo&&{nome:"Hipossuficiencia",conteudo:ent.hipo},
    ].filter(Boolean),
  });

  /* ── IA ── */
  const contextoIA=()=>{const aL=AREAS.find(a=>a.id===form.area)?.label||form.area||"?";const fL=FASES.find(x=>x.id===form.fase)?.label||"?";return `Caso atual: Área ${aL} | Fase ${fL} | Complexidade ${form.complexidade} | Valor R$ ${form.valorCausa||"?"} | Modalidade ${form.tipoHonorario||"?"} | OAB: ${OAB_T[form.area]?.min||10}%–${OAB_T[form.area]?.max||20}%, sug ${OAB_T[form.area]?.sug||15}%, PL ref R$${OAB_T[form.area]?.h||350}/h`;};
  const sysIA=`Você é o Assistente Jurídico do HonorFácil, especialista em honorários advocatícios brasileiros (tabela OAB, Código de Ética 2025). Ao receber documentos (PDFs, imagens de contratos/petições/citações), extraia: tipo, área do direito, valor da causa, partes, complexidade. Seja técnico e direto. Português BR. Máx 4 parágrafos.`;
  const analisarIA=async()=>{
    if(!form.area){setIaErr("Selecione a área do direito primeiro.");setIaPanel(true);return;}
    setIaLoading(true);setIaResult(null);setIaErr("");setIaPanel(true);
    const aL=AREAS.find(a=>a.id===form.area)?.label||form.area;
    const prompt=`Analise e responda APENAS JSON sem markdown:\n{"modalidade_recomendada":"prolabore","justificativa":"","percentual_sugerido":0,"prolabore_sugerido":0,"alerta":null,"dicas":["","",""],"score_viabilidade":7}\nCaso: Área ${aL}, Fase ${FASES.find(x=>x.id===form.fase)?.label||"?"}, Complexidade ${form.complexidade}, Valor R$ ${form.valorCausa||"?"}, OAB ${OAB_T[form.area]?.min||10}%–${OAB_T[form.area]?.max||20}%, sug ${OAB_T[form.area]?.sug||15}%, PL R$${OAB_T[form.area]?.h||350}/h.`;
    try{
      const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:600,messages:[{role:"user",content:prompt}]})});
      if(!resp.ok){const e=await resp.json().catch(()=>({}));throw new Error(e.error?.message||`HTTP ${resp.status}`);}
      const data=await resp.json();
      const txt=(data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("").trim();
      if(!txt) throw new Error("Resposta vazia");
      setIaResult(JSON.parse(txt.replace(/^`[a-z]*\n?/,"").replace(/\n?`$/,"").trim()));
    }catch(e){setIaErr(`${e.message}`);}
    setIaLoading(false);
  };
  const handleFile=e=>{const file=e.target.files[0];if(!file)return;if(file.size>5*1024*1024){alert("Máx 5MB.");return;}const rd=new FileReader();rd.onload=ev=>{const b64=ev.target.result.split(",")[1];setChatFile({nome:file.name,tipo:file.type,base64:b64,mediaType:file.type,preview:file.type.startsWith("image/")?ev.target.result:null});};rd.readAsDataURL(file);e.target.value="";};
  const enviarChat=async()=>{
    const msg=chatInput.trim();if((!msg&&!chatFile)||chatLoading)return;
    const texto=chatMsgs.length===0?`${contextoIA()}\n\n${msg||"Analise o arquivo."}`:msg||"Analise o arquivo.";
    const conteudo=chatFile?[chatFile.tipo==="application/pdf"?{type:"document",source:{type:"base64",media_type:"application/pdf",data:chatFile.base64}}:{type:"image",source:{type:"base64",media_type:chatFile.mediaType,data:chatFile.base64}},{type:"text",text:texto}]:texto;
    const nm={role:"user",content:conteudo,_ex:(chatFile?`📎 ${chatFile.nome}\n`:"")+msg,_prev:chatFile?.preview};
    const nh=[...chatMsgs,nm];
    setChatMsgs(nh);setChatInput("");setChatFile(null);setChatLoading(true);
    setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),100);
    try{
      const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:800,system:sysIA,messages:nh.map(({_ex,_prev,...m})=>m)})});
      if(!resp.ok){const e=await resp.json().catch(()=>({}));throw new Error(e.error?.message||`HTTP ${resp.status}`);}
      const data=await resp.json();
      const txt=(data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("").trim();
      setChatMsgs(h=>[...h,{role:"assistant",content:txt,_ex:txt}]);
    }catch(e){setChatMsgs(h=>[...h,{role:"assistant",content:`⚠️ ${e.message}`,_ex:`⚠️ ${e.message}`}]);}
    setChatLoading(false);setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),100);
  };

  /* ══════ CALCULADORA ══════ */
  const renderCalc=()=>{
    const oabL=OAB_T[form.area]||{min:10,max:20,sug:15,h:350};
    const multL=COMPLEXIDADES.find(c=>c.id===form.complexidade)?.mult||1;
    const resL=calcRes(form,multL,oabL);
    const parcL=parseInt(form.parcelas)||1;
    const par1L=resL.liq/parcL;

    const progresso=()=>{let p=0;if(form.area)p++;if(form.tipoHonorario)p++;if(resL.liq>0)p++;return p;};
    const pct=Math.round((progresso()/3)*100);

    return(
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        {/* Barra de progresso */}
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{fontSize:11,color:T.slate,fontWeight:600}}>Preenchimento</span>
            <span style={{fontSize:11,color:T.blue,fontWeight:700}}>{pct}%</span>
          </div>
          <div style={{height:5,background:T.border,borderRadius:3,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${T.blue},${T.green})`,borderRadius:3,transition:"width .5s"}}/>
          </div>
        </div>

        {/* BLOCO 1 — Área (visual, cards coloridos) */}
        <Card>
          <p style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:T.text}}>1. Área do Direito</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7}}>
            {AREAS.map(a=>{
              const on=form.area===a.id;
              return(
                <button key={a.id} onClick={()=>set("area",a.id)} style={{padding:"11px 4px",border:`2px solid ${on?a.cor:T.border}`,borderRadius:11,background:on?a.cor+"18":T.white,cursor:"pointer",textAlign:"center",transition:"all .2s",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                  <span style={{fontSize:18}}>{a.icon}</span>
                  <span style={{fontSize:9,fontWeight:on?700:500,color:on?T.text:T.text2,lineHeight:1.2}}>{a.label}</span>
                  {on&&<span style={{fontSize:8,color:a.cor,fontWeight:700}}>{OAB_T[a.id]?.sug||0}% sug.</span>}
                </button>
              );
            })}
          </div>
          {form.area&&(
            <div style={{marginTop:10,background:T.blueL,borderRadius:8,padding:"8px 12px",display:"flex",gap:10,alignItems:"center",border:`1px solid ${T.blueM}`}}>
              <span style={{fontSize:16}}>{AREAS.find(a=>a.id===form.area)?.icon}</span>
              <div style={{flex:1}}>
                <p style={{margin:0,fontSize:11,color:T.blue,fontWeight:700}}>Tabela OAB — {AREAS.find(a=>a.id===form.area)?.label}</p>
                <p style={{margin:0,fontSize:10,color:T.slate}}>{oabL.min}% a {oabL.max}% · Sugerido: <strong style={{color:T.gold}}>{oabL.sug}%</strong> · Pro labore ref.: R${oabL.h}/hora · {oabL.desc}</p>
              </div>
            </div>
          )}
        </Card>

        {/* BLOCO 2 — Fase + Complexidade (compacto) */}
        {form.area&&(
          <Card>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <div>
                <p style={{margin:"0 0 10px",fontSize:13,fontWeight:700,color:T.text}}>2. Fase</p>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
                  {FASES.map(f=><Chip key={f.id} label={f.label} active={form.fase===f.id} onClick={()=>set("fase",f.id)}/>)}
                </div>
              </div>
              <div>
                <p style={{margin:"0 0 10px",fontSize:13,fontWeight:700,color:T.text}}>3. Complexidade</p>
                <div style={{display:"flex",flexDirection:"column",gap:5}}>
                  {COMPLEXIDADES.map(c=>(
                    <button key={c.id} onClick={()=>set("complexidade",c.id)} style={{padding:"8px 10px",border:`2px solid ${form.complexidade===c.id?c.cor:T.border}`,borderRadius:9,background:form.complexidade===c.id?c.cor+"15":T.white,cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:8,transition:"all .2s"}}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:c.cor,flexShrink:0}}/>
                      <span style={{fontSize:11,fontWeight:form.complexidade===c.id?700:500,color:form.complexidade===c.id?T.text:T.text2}}>{c.label}</span>
                      <span style={{marginLeft:"auto",fontSize:10,color:c.cor,fontWeight:700}}>{c.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* BLOCO 3 — Tipo de honorário + valores */}
        {form.area&&(
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <p style={{margin:0,fontSize:13,fontWeight:700,color:T.text}}>4. Estrutura dos Honorários</p>
              <button onClick={analisarIA} style={{padding:"5px 10px",background:T.purpleL,border:`1px solid ${T.purple}44`,borderRadius:7,cursor:"pointer",fontSize:10,fontWeight:700,color:T.purple,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
                🤖 Sugerir IA
              </button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
              {[{id:"prolabore",icon:"⏱️",l:"Pro Labore",s:"Hora/Dia/Fixo"},{id:"percentual",icon:"📊",l:"Percentual",s:"% êxito"},{id:"misto",icon:"🔀",l:"Misto",s:"PL + %"}].map(t=>{const on=form.tipoHonorario===t.id;return(
                <button key={t.id} onClick={()=>set("tipoHonorario",t.id)} style={{padding:"13px 6px",border:`2px solid ${on?T.blue:T.border}`,borderRadius:10,background:on?T.blueL:T.white,cursor:"pointer",textAlign:"center",transition:"all .2s"}}>
                  <div style={{fontSize:20}}>{t.icon}</div>
                  <div style={{fontSize:11,fontWeight:700,color:on?T.blue:T.text2,marginTop:3}}>{t.l}</div>
                  <div style={{fontSize:9,color:T.muted}}>{t.s}</div>
                </button>);})}
            </div>

            {(form.tipoHonorario==="prolabore"||form.tipoHonorario==="misto")&&(
              <div style={{background:"#f0f7ff",borderRadius:10,padding:14,border:"1.5px solid #bfdbfe",marginBottom:12}}>
                <p style={{margin:"0 0 10px",fontSize:10,fontWeight:700,color:T.blue,textTransform:"uppercase"}}>⏱️ Pro Labore</p>
                {form.tipoHonorario==="misto"
                  ?<MInput label="Valor fixo (pago independente do resultado)" value={form.valorFixoMisto} onChange={v=>set("valorFixoMisto",v)}/>
                  :<div style={{display:"grid",gap:10}}>
                    <div><Lbl>Cobrado por</Lbl><div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6}}>{[{id:"hora",l:"Hora",s:`R$${oabL.h}`},{id:"dia",l:"Dia",s:`R$${oabL.h*8}`},{id:"mes",l:"Mês",s:"Retainer"},{id:"fixo",l:"Fixo",s:"Único"}].map(x=><Chip key={x.id} label={x.l} sub={x.s} active={form.tipoProLabore===x.id} onClick={()=>set("tipoProLabore",x.id)}/>)}</div></div>
                    <div style={{display:"grid",gridTemplateColumns:form.tipoProLabore==="fixo"?"1fr":"1fr 1fr",gap:10}}>
                      {form.tipoProLabore!=="fixo"&&<NInput label={`Qtd. ${form.tipoProLabore==="hora"?"horas":form.tipoProLabore==="dia"?"dias":"meses"}`} value={form.qtd} onChange={e=>set("qtd",e.target.value.replace(/\D/g,""))}/>}
                      <MInput label={form.tipoProLabore==="fixo"?"Valor fixo":`R$ por ${form.tipoProLabore}`} value={form.valorUnit} onChange={v=>set("valorUnit",v)} hint={`Ref. OAB: R$${oabL.h}/hora`}/>
                    </div>
                  </div>
                }
              </div>
            )}

            {(form.tipoHonorario==="percentual"||form.tipoHonorario==="misto")&&(
              <div style={{background:T.greenL,borderRadius:10,padding:14,border:"1.5px solid #bbf7d0",marginBottom:12}}>
                <p style={{margin:"0 0 10px",fontSize:10,fontWeight:700,color:T.green,textTransform:"uppercase"}}>📊 Honorários de Êxito</p>
                {form.area&&<div style={{background:T.white,borderRadius:7,padding:"7px 10px",marginBottom:10,fontSize:11,color:T.text2,border:`1px solid ${T.border}`}}>OAB: <strong>{oabL.min}%–{oabL.max}%</strong> · <span style={{color:T.gold,fontWeight:700}}>Sug.: {oabL.sug}%</span></div>}
                <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:10}}>
                  <MInput label="Valor da causa / benefício" value={form.valorCausa} onChange={v=>set("valorCausa",v)}/>
                  <NInput decimal label={form.tipoHonorario==="misto"?"% êxito":"% honorários"} value={form.tipoHonorario==="misto"?form.percentualMisto:form.percentualExito} onChange={e=>set(form.tipoHonorario==="misto"?"percentualMisto":"percentualExito",e.target.value.replace(/[^0-9.]/g,""))} suffix="%"/>
                </div>
                {parseBRL(form.valorCausa)>0&&<div style={{marginTop:8,background:"#d1fae5",borderRadius:7,padding:"6px 10px",fontSize:11,color:T.green}}>Êxito calculado: <strong>{fmt(parseBRL(form.valorCausa)*((parseFloat(form.tipoHonorario==="misto"?form.percentualMisto:form.percentualExito)||(form.tipoHonorario==="misto"?Math.round(oabL.sug/2):oabL.sug))/100)*multL)}</strong></div>}
              </div>
            )}

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
              <FInput label="Nome do cliente" value={form.cliente} onChange={e=>set("cliente",e.target.value)} placeholder="Nome / Razão Social"/>
              <NInput decimal label="Desconto (%)" value={form.desconto} onChange={e=>set("desconto",e.target.value.replace(/[^0-9.]/g,""))} suffix="%"/>
              <NInput label="Parcelas" value={form.parcelas} onChange={e=>set("parcelas",e.target.value.replace(/\D/g,""))} suffix="×"/>
            </div>

            {/* Documentos */}
            <div style={{marginBottom:14}}>
              <Lbl>Documentos automáticos (opcional)</Lbl>
              <Toggle label="Contrato de Honorários" sub="Lei 8.906/94 · CPC 2015 · 2025" checked={form.gerarContrato} onChange={v=>set("gerarContrato",v)}/>
              <Toggle label="Procuração Ad Judicia et Extra" sub="STF · STJ · TST · TRFs" checked={form.gerarProcuracao} onChange={v=>set("gerarProcuracao",v)}/>
              <Toggle label="Declaração de Hipossuficiência" sub="Art. 99 CPC · Lei 1.060/50" checked={form.gerarHipo} onChange={v=>set("gerarHipo",v)}/>
            </div>
          </Card>
        )}

        {/* BLOCO 4 — Resultado em tempo real */}
        {resL.liq>0&&(
          <div style={{background:`linear-gradient(135deg,${T.blue},${T.blue2})`,borderRadius:16,padding:"20px",display:"flex",justifyContent:"space-between",alignItems:"flex-end",gap:10}}>
            <div>
              <p style={{margin:"0 0 3px",fontSize:9,color:"rgba(255,255,255,.65)",textTransform:"uppercase",letterSpacing:".1em"}}>Total dos Honorários</p>
              <p style={{margin:"0 0 4px",fontSize:32,fontWeight:900,color:"#fff",lineHeight:1}}>{fmt(resL.liq)}</p>
              {parseFloat(form.desconto)>0&&<p style={{margin:0,fontSize:11,color:"rgba(255,255,255,.55)",textDecoration:"line-through"}}>{fmt(resL.bruto)}</p>}
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{margin:0,fontSize:9,color:"rgba(255,255,255,.65)"}}>Parcelado em</p>
              <p style={{margin:"2px 0 0",fontSize:15,fontWeight:700,color:"#fff"}}>{parcL}× {fmt(par1L)}</p>
              <p style={{margin:"2px 0 0",fontSize:9,color:"rgba(255,255,255,.5)"}}>complexidade ×{multL.toFixed(1)}</p>
            </div>
          </div>
        )}

        {/* CTA */}
        {form.tipoHonorario&&(
          <Btn v="primary" full onClick={gerarProposta}>✓ Gerar Proposta →</Btn>
        )}

        {/* Step 4 — após gerar */}
        {step===4&&hist[0]&&(()=>{
          const ent=hist[0];
          return(
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div style={{background:`linear-gradient(135deg,${T.green},#15803d)`,borderRadius:12,padding:"14px 16px",textAlign:"center"}}>
                <p style={{margin:"0 0 3px",fontSize:10,color:"rgba(255,255,255,.7)",textTransform:"uppercase"}}>✓ Proposta Gerada</p>
                <p style={{margin:0,fontSize:28,fontWeight:900,color:"#fff"}}>{fmt(ent.res.liq)}</p>
              </div>
              <button onClick={()=>abrirShare(ent)} style={{width:"100%",padding:"14px",background:T.white,border:`1.5px solid ${T.border}`,borderRadius:11,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:12,transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=T.green;e.currentTarget.style.background=T.greenL;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=T.border;e.currentTarget.style.background=T.white;}}>
                <span style={{fontSize:24}}>📤</span>
                <div style={{textAlign:"left"}}><p style={{margin:0,fontSize:13,fontWeight:700,color:T.text}}>Compartilhar / Baixar</p><p style={{margin:0,fontSize:10,color:T.muted}}>WhatsApp · Copiar · PDF · Excel · Documentos</p></div>
              </button>
              <PreviewProp f={ent.form} r={ent.res} p={ent.parcelas} p1={ent.parcela} m={ent.mult} sett={sett}/>
              <FInput label="Observações adicionais" value={form.notas} onChange={e=>set("notas",e.target.value)} rows={2} placeholder="Cláusulas adicionais…"/>
              <Btn v="ghost" full onClick={()=>{setForm(FORM0);setStep(1);}}>+ Nova Proposta</Btn>
            </div>
          );
        })()}
      </div>
    );
  };

  /* ══════ DASHBOARD ══════ */
  const Dashboard=()=>{
    const totalOrc=hist.reduce((s,h)=>s+h.res.liq,0);
    const recebido=recs.filter(r=>r.status==="pago").reduce((s,r)=>s+r.valor,0);
    const totalAtras=atrasados.reduce((s,r)=>s+r.valor,0);
    const propMes=hist.filter(h=>new Date(h.data).getMonth()===new Date().getMonth()).length;
    const areas=Object.entries(hist.reduce((a,h)=>{a[h.form.area]=(a[h.form.area]||0)+1;return a;},{})).sort((a,b)=>b[1]-a[1]).slice(0,3);
    return(
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div style={{background:`linear-gradient(135deg,${T.blue},${T.blue2})`,borderRadius:16,padding:"20px",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",right:-20,top:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.08)"}}/>
          <p style={{margin:"0 0 3px",fontSize:10,color:"rgba(255,255,255,.65)",textTransform:"uppercase",letterSpacing:".1em",fontWeight:600}}>Total Orçado</p>
          <p style={{margin:"0 0 8px",fontSize:32,fontWeight:900,color:"#fff",lineHeight:1}}>{fmtK(totalOrc)}</p>
          <p style={{margin:0,fontSize:12,color:"rgba(255,255,255,.6)"}}>{hist.length} proposta{hist.length!==1?"s":""} · {propMes} este mês</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Card accent={T.green}><p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:T.green,textTransform:"uppercase"}}>✓ Recebido</p><p style={{margin:0,fontSize:20,fontWeight:800,color:T.green}}>{fmtK(recebido)}</p></Card>
          <Card accent={totalAtras>0?T.red:T.border}><p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:totalAtras>0?T.red:T.muted,textTransform:"uppercase"}}>⚠️ Atrasado</p><p style={{margin:0,fontSize:20,fontWeight:800,color:totalAtras>0?T.red:T.muted}}>{fmtK(totalAtras)}</p></Card>
        </div>
        {/* Ações */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
          {[{icon:"📝",label:"Calcular",fn:()=>setTela("calc"),bg:T.blueL,cor:T.blue},{icon:"🤖",label:"IA",fn:()=>setIaPanel(true),bg:T.purpleL,cor:T.purple},{icon:"💰",label:"Receber",fn:()=>setTela("recs"),bg:T.greenL,cor:T.green},{icon:"📊",label:"Relatórios",fn:()=>setTela("relat"),bg:T.goldL,cor:T.gold}].map(a=>(
            <button key={a.label} onClick={a.fn} style={{padding:"13px 4px",background:a.bg,border:`1.5px solid ${a.cor}33`,borderRadius:12,cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:6,transition:"transform .2s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
              <span style={{fontSize:22}}>{a.icon}</span><span style={{fontSize:9,fontWeight:700,color:a.cor,textAlign:"center",lineHeight:1.3}}>{a.label}</span>
            </button>
          ))}
        </div>
        {areas.length>0&&(
          <div>
            <p style={{margin:"0 0 8px",fontSize:11,fontWeight:600,color:T.slate,textTransform:"uppercase",letterSpacing:".07em"}}>Suas áreas</p>
            {areas.map(([id,qtd])=>{const ar=AREAS.find(a=>a.id===id);const p=Math.round((qtd/hist.length)*100);return(
              <Card key={id} style={{padding:"10px 13px",marginBottom:7}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:16,flexShrink:0}}>{ar?.icon||"⚖️"}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:12,fontWeight:600,color:T.text}}>{ar?.label||id}</span><span style={{fontSize:10,color:T.muted}}>{qtd} proposta{qtd!==1?"s":""}</span></div>
                    <div style={{height:4,background:T.border,borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${p}%`,background:ar?.cor||T.blue,borderRadius:2}}/></div>
                  </div>
                </div>
              </Card>
            );})}
          </div>
        )}
        {hist.slice(0,3).length>0&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <p style={{margin:0,fontSize:11,fontWeight:600,color:T.slate,textTransform:"uppercase",letterSpacing:".07em"}}>Recentes</p>
              <button onClick={()=>setTela("hist")} style={{background:"none",border:"none",fontSize:11,color:T.blue,cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>Ver todas →</button>
            </div>
            {hist.slice(0,3).map(ent=>{const ar=AREAS.find(a=>a.id===ent.form.area);return(
              <Card key={ent.id} style={{padding:"10px 13px",marginBottom:7,cursor:"pointer"}} onClick={()=>setPropVis(ent)}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:32,height:32,borderRadius:8,background:ar?.cor+"18",border:`1px solid ${ar?.cor+"33"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{ar?.icon||"📋"}</div>
                  <div style={{flex:1,minWidth:0}}><p style={{margin:0,fontSize:12,fontWeight:700,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{ent.form.cliente||"—"}</p><p style={{margin:0,fontSize:10,color:T.muted}}>{ar?.label} · {dataBr(new Date(ent.data))}</p></div>
                  <span style={{fontSize:13,fontWeight:800,color:T.blue,flexShrink:0}}>{fmtK(ent.res.liq)}</span>
                </div>
              </Card>
            );})}
          </div>
        )}
        {atrasados.slice(0,2).map(r=>(
          <Card key={r.id} accent={T.red} style={{padding:"11px 13px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><p style={{margin:0,fontSize:12,fontWeight:700,color:T.text}}>{r.cliente}</p><p style={{margin:0,fontSize:10,color:T.muted}}>Venceu {dataBr(new Date(r.vencimento+"T12:00:00"))}</p></div>
              <div style={{textAlign:"right"}}><p style={{margin:"0 0 4px",fontSize:14,fontWeight:800,color:T.red}}>{fmt(r.valor)}</p><button onClick={()=>setRecs(rs=>rs.map(x=>x.id===r.id?{...x,status:"pago"}:x))} style={{padding:"3px 9px",background:T.green,color:"#fff",border:"none",borderRadius:6,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✓ Pago</button></div>
            </div>
          </Card>
        ))}
        {hist.length===0&&<div style={{textAlign:"center",padding:"36px 20px",background:T.white,borderRadius:16,border:`2px dashed ${T.border}`}}><p style={{fontSize:52,margin:"0 0 12px"}}>⚖️</p><p style={{margin:"0 0 6px",fontSize:17,fontWeight:800,color:T.text}}>Bem-vindo ao HonorFácil</p><p style={{margin:"0 0 20px",fontSize:13,color:T.muted,lineHeight:1.7}}>Calcule honorários em 3 minutos.<br/>Sem cadastro. Dados no seu dispositivo.</p><Btn v="primary" onClick={()=>setTela("calc")}>📝 Criar primeira proposta →</Btn></div>}
      </div>
    );
  };

  /* ══════ RECEBIMENTOS ══════ */
  const renderRecs=()=>{
    const [filtro,setFiltro]=useState("todos");
    const hj2=hoje();
    const rs=recs.map(r=>r.status==="pendente"&&r.vencimento<hj2?{...r,status:"atrasado"}:r);
    const tots={pago:rs.filter(r=>r.status==="pago").reduce((s,r)=>s+r.valor,0),pendente:rs.filter(r=>r.status==="pendente").reduce((s,r)=>s+r.valor,0),atrasado:rs.filter(r=>r.status==="atrasado").reduce((s,r)=>s+r.valor,0)};
    const fil=(filtro==="todos"?rs:rs.filter(r=>r.status===filtro)).sort((a,b)=>a.vencimento.localeCompare(b.vencimento));
    const lembrar=(r)=>{
      const pgto=dadosPgto.pix?`\n\n💳 *CHAVE PIX:* ${dadosPgto.pix}`:dadosPgto.banco?`\n\n🏦 *BANCO:* ${dadosPgto.banco} · Ag: ${dadosPgto.agencia} · Cc: ${dadosPgto.conta}\nTitular: ${dadosPgto.titular}`:"";
      const msg=`*🔔 LEMBRETE DE HONORÁRIOS*\n${sett.nomeEscritorio?sett.nomeEscritorio+"\n":""}\nPrezado(a) *${r.cliente}*,\n\n📄 Parcela ${r.parcela}/${r.total} — *${fmt(r.valor)}*\n📅 Vencimento: ${dataBr(new Date(r.vencimento+"T12:00:00"))}${pgto}\n\n_Por favor, confirme com o comprovante._\n_HonorFácil_`;
      setShareData({titulo:"Lembrete de Cobrança",msg,pdfHtml:null,csvData:null,docs:[]});
    };
    return(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
          {[{l:"Recebido",v:tots.pago,c:T.green,bg:T.greenL},{l:"Pendente",v:tots.pendente,c:T.gold,bg:T.goldL},{l:"Atrasado",v:tots.atrasado,c:T.red,bg:T.redL}].map(k=>(
            <div key={k.l} style={{background:k.bg,borderRadius:11,padding:"11px 12px",border:`1px solid ${k.c}33`}}>
              <p style={{margin:"0 0 2px",fontSize:9,fontWeight:700,color:k.c,textTransform:"uppercase"}}>{k.l}</p>
              <p style={{margin:0,fontSize:16,fontWeight:800,color:k.c}}>{fmtK(k.v)}</p>
            </div>
          ))}
        </div>
        {/* Dados de pagamento */}
        <Card>
          <p style={{margin:"0 0 10px",fontSize:12,fontWeight:700,color:T.text}}>💳 Seus dados de pagamento (para lembrete)</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
            {[{id:"pix",icon:"🏦",l:"PIX"},{id:"banco",icon:"🏛️",l:"Transferência"}].map(t=>(
              <button key={t.id} onClick={()=>setDadosPgto(d=>({...d,tipo:t.id}))} style={{padding:"9px",border:`2px solid ${dadosPgto.tipo===t.id?T.blue:T.border}`,borderRadius:9,background:dadosPgto.tipo===t.id?T.blueL:T.white,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}>
                <span style={{fontSize:16}}>{t.icon}</span><span style={{fontSize:12,fontWeight:dadosPgto.tipo===t.id?700:500,color:dadosPgto.tipo===t.id?T.blue:T.text2}}>{t.l}</span>
              </button>
            ))}
          </div>
          {dadosPgto.tipo==="pix"
            ?<FInput label="Chave PIX" value={dadosPgto.pix} onChange={e=>setDadosPgto(d=>({...d,pix:e.target.value}))} placeholder="CPF, CNPJ, e-mail, telefone ou aleatória"/>
            :<div style={{display:"grid",gap:8}}>
              <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:7}}>
                <FInput label="Banco" value={dadosPgto.banco} onChange={e=>setDadosPgto(d=>({...d,banco:e.target.value}))} placeholder="Ex: Nubank"/>
                <FInput label="Agência" value={dadosPgto.agencia} onChange={e=>setDadosPgto(d=>({...d,agencia:e.target.value}))} placeholder="0001"/>
                <FInput label="Conta" value={dadosPgto.conta} onChange={e=>setDadosPgto(d=>({...d,conta:e.target.value}))} placeholder="12345-6"/>
              </div>
              <FInput label="Titular" value={dadosPgto.titular} onChange={e=>setDadosPgto(d=>({...d,titular:e.target.value}))} placeholder="Nome completo"/>
            </div>
          }
        </Card>
        {/* Filtros */}
        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
          {["todos","pendente","atrasado","pago"].map(f=>(
            <button key={f} onClick={()=>setFiltro(f)} style={{padding:"5px 12px",border:`1.5px solid ${filtro===f?T.blue:T.border}`,borderRadius:20,background:filtro===f?T.blueL:T.white,cursor:"pointer",fontSize:11,fontWeight:filtro===f?700:400,color:filtro===f?T.blue:T.slate,fontFamily:"inherit"}}>
              {f==="todos"?"Todos":f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
        {fil.length===0
          ?<Card style={{textAlign:"center",padding:"28px",color:T.muted,fontSize:13}}>Nenhum lançamento encontrado.</Card>
          :fil.map(r=>(
            <Card key={r.id} accent={r.status==="atrasado"?T.red:r.status==="pago"?T.green:undefined} style={{padding:"11px 13px"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{margin:0,fontSize:12,fontWeight:700,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.cliente||"—"}</p>
                  <p style={{margin:"1px 0 0",fontSize:10,color:T.muted}}>Parc. {r.parcela}/{r.total} · {dataBr(new Date(r.vencimento+"T12:00:00"))}</p>
                </div>
                <p style={{margin:0,fontSize:14,fontWeight:800,color:T.blue,flexShrink:0}}>{fmt(r.valor)}</p>
                <div style={{display:"flex",gap:5,flexShrink:0}}>
                  {r.status!=="pago"&&<button onClick={()=>lembrar(r)} style={{padding:"6px 9px",background:T.whats+"15",border:`1px solid ${T.whats}44`,borderRadius:7,fontSize:13,cursor:"pointer"}}>💬</button>}
                  {r.status!=="pago"?<button onClick={()=>setRecs(rs=>rs.map(x=>x.id===r.id?{...x,status:"pago"}:x))} style={{padding:"6px 11px",background:T.green,color:"#fff",border:"none",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✓</button>:<button onClick={()=>setRecs(rs=>rs.map(x=>x.id===r.id?{...x,status:"pendente"}:x))} style={{padding:"6px 11px",background:"transparent",color:T.muted,border:`1px solid ${T.border}`,borderRadius:7,fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>↩</button>}
                </div>
              </div>
            </Card>
          ))
        }
      </div>
    );
  };

  /* ══════ RELATÓRIOS ══════ */
  const Relatorios=()=>{
    const [per,setPer]=useState("6m");
    const meses=per==="3m"?3:per==="6m"?6:12;
    const dados=Array.from({length:meses},(_,i)=>{
      const d=new Date();d.setMonth(d.getMonth()-meses+i+1);d.setDate(1);
      const ch=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      const ps=hist.filter(h=>h.data.startsWith(ch));
      const rc=recs.filter(r=>r.vencimento.startsWith(ch)&&r.status==="pago");
      return{mes:d.toLocaleDateString("pt-BR",{month:"short"}).replace(".",""),orc:Math.round(ps.reduce((s,h)=>s+h.res.liq,0)),rec:Math.round(rc.reduce((s,r)=>s+r.valor,0)),qtd:ps.length};
    });
    const pie=AREAS.map(a=>{const ps=hist.filter(h=>h.form.area===a.id);return{name:a.label,value:ps.reduce((s,h)=>s+h.res.liq,0),fill:a.cor};}).filter(a=>a.value>0).sort((a,b)=>b.value-a.value);
    const tot=pie.reduce((s,a)=>s+a.value,0);
    const fmtMil=v=>v>=1000?`${(v/1000).toFixed(0)}k`:String(v);
    return(
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          {[{id:"3m",l:"3 meses"},{id:"6m",l:"6 meses"},{id:"12m",l:"12 meses"}].map(p=>(
            <button key={p.id} onClick={()=>setPer(p.id)} style={{padding:"6px 13px",border:`1.5px solid ${per===p.id?T.blue:T.border}`,borderRadius:20,background:per===p.id?T.blueL:T.white,cursor:"pointer",fontSize:11,fontWeight:per===p.id?700:400,color:per===p.id?T.blue:T.slate,fontFamily:"inherit"}}>{p.l}</button>
          ))}
        </div>
        {dados.some(d=>d.orc>0)?(
          <Card>
            <p style={{margin:"0 0 14px",fontSize:13,fontWeight:700,color:T.text}}>Faturamento Mensal</p>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={dados} barGap={2}>
                <XAxis dataKey="mes" tick={{fontSize:9,fill:T.muted}} axisLine={false} tickLine={false}/>
                <YAxis tickFormatter={fmtMil} tick={{fontSize:9,fill:T.muted}} axisLine={false} tickLine={false} width={34}/>
                <Tooltip formatter={v=>fmt(v)} labelStyle={{fontSize:11}} contentStyle={{borderRadius:8,border:`1px solid ${T.border}`,fontSize:11}}/>
                <Bar dataKey="orc" name="Orçado" fill={T.blue} radius={[4,4,0,0]}/>
                <Bar dataKey="rec" name="Recebido" fill={T.green} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <div style={{display:"flex",gap:14,justifyContent:"center",marginTop:6}}>
              <span style={{fontSize:10,color:T.muted,display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:T.blue,display:"inline-block"}}/>Orçado</span>
              <span style={{fontSize:10,color:T.muted,display:"flex",alignItems:"center",gap:4}}><span style={{width:10,height:10,borderRadius:2,background:T.green,display:"inline-block"}}/>Recebido</span>
            </div>
          </Card>
        ):<Card style={{textAlign:"center",padding:"28px",color:T.muted}}><p style={{fontSize:28,margin:"0 0 6px"}}>📊</p><p style={{fontSize:12}}>Crie propostas para ver os gráficos.</p></Card>}
        {pie.length>0&&(
          <Card>
            <p style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:T.text}}>Honorários por Área</p>
            <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
              <ResponsiveContainer width={120} height={120}>
                <PieChart><Pie data={pie} dataKey="value" innerRadius={34} outerRadius={52} paddingAngle={2}>{pie.map((a,i)=><Cell key={i} fill={a.fill}/>)}</Pie></PieChart>
              </ResponsiveContainer>
              <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",gap:5}}>
                {pie.map((a,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:7}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:a.fill,flexShrink:0}}/>
                    <span style={{flex:1,fontSize:11,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{a.name}</span>
                    <span style={{fontSize:11,fontWeight:700,color:T.blue,flexShrink:0}}>{tot>0?Math.round((a.value/tot)*100):0}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    );
  };

  /* ══════ FINANÇAS — Contas bancárias + orçamento ══════ */
  const renderFinancas=()=>{
    const [aba,setAba]=useState("contas");
    const [novaContaModal,setNovaContaModal]=useState(false);
    const [novaContaForm,setNovaContaForm]=useState({nome:"",banco:"",tipo:"corrente",saldo:"",cor:"#2563eb",logo:null});
    const [novaTrans,setNovaTrans]=useState(false);
    const [transForm,setTransForm]=useState({tipo:"entrada",descricao:"",valor:"",data:hoje(),contaId:"",categoria:""});
    const logoContaRef=useRef();
    const totalSaldo=contas.reduce((s,c)=>s+parseBRL(c.saldo),0);
    const entradas=transacoes.filter(t=>t.tipo==="entrada").reduce((s,t)=>s+parseBRL(t.valor),0);
    const saidas=transacoes.filter(t=>t.tipo==="saida").reduce((s,t)=>s+parseBRL(t.valor),0);
    const salvarConta=()=>{
      if(!novaContaForm.nome){alert("Informe o nome.");return;}
      setContas(cs=>[...cs,{...novaContaForm,id:uid()}]);
      setNovaContaForm({nome:"",banco:"",tipo:"corrente",saldo:"",cor:"#2563eb",logo:null});
      setNovaContaModal(false);
    };
    const salvarTrans=()=>{
      if(!transForm.descricao||!transForm.valor){alert("Preencha descrição e valor.");return;}
      setTransacoes(ts=>[{...transForm,id:uid()},...ts]);
      setTransForm({tipo:"entrada",descricao:"",valor:"",data:hoje(),contaId:"",categoria:""});
      setNovaTrans(false);
    };
    const handleLogoContaUpload=e=>{const file=e.target.files[0];if(!file)return;const rd=new FileReader();rd.onload=ev=>setNovaContaForm(f=>({...f,logo:ev.target.result}));rd.readAsDataURL(file);e.target.value="";};
    return(
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {/* KPIs */}
        <div style={{background:`linear-gradient(135deg,#0f766e,#0891b2)`,borderRadius:16,padding:"18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><p style={{margin:"0 0 3px",fontSize:10,color:"rgba(255,255,255,.65)",textTransform:"uppercase"}}>Saldo Total</p><p style={{margin:0,fontSize:26,fontWeight:900,color:"#fff"}}>{fmt(totalSaldo)}</p></div>
          <div style={{textAlign:"right"}}>
            <p style={{margin:"0 0 2px",fontSize:11,color:"rgba(255,255,255,.7)"}}>↑ {fmt(entradas)}</p>
            <p style={{margin:0,fontSize:11,color:"rgba(255,255,255,.5)"}}>↓ {fmt(saidas)}</p>
          </div>
        </div>
        {/* Abas */}
        <div style={{display:"flex",gap:5}}>
          {[{id:"contas",l:"🏦 Contas"},{id:"transacoes",l:"💸 Transações"},{id:"orcamento",l:"📋 Orçamento"}].map(a=>(
            <button key={a.id} onClick={()=>setAba(a.id)} style={{padding:"7px 13px",border:`1.5px solid ${aba===a.id?T.blue:T.border}`,borderRadius:20,background:aba===a.id?T.blueL:T.white,cursor:"pointer",fontSize:11,fontWeight:aba===a.id?700:400,color:aba===a.id?T.blue:T.slate,fontFamily:"inherit",whiteSpace:"nowrap"}}>{a.l}</button>
          ))}
        </div>

        {/* ABA CONTAS */}
        {aba==="contas"&&(
          <>
            <button onClick={()=>setNovaContaModal(true)} style={{width:"100%",padding:"12px",background:T.blueL,border:`2px dashed ${T.blueM}`,borderRadius:12,cursor:"pointer",fontSize:13,fontWeight:700,color:T.blue,fontFamily:"inherit",display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
              <span style={{fontSize:18}}>+</span> Adicionar Conta
            </button>
            {contas.length===0&&<Card style={{textAlign:"center",padding:"28px",color:T.muted}}><p style={{fontSize:28,margin:"0 0 6px"}}>🏦</p><p style={{fontSize:12}}>Adicione suas contas bancárias para controlar seu saldo.</p></Card>}
            {contas.map(c=>{
              const trans=transacoes.filter(t=>t.contaId===c.id);
              const saldoAtual=parseBRL(c.saldo)+trans.filter(t=>t.tipo==="entrada").reduce((s,t)=>s+parseBRL(t.valor),0)-trans.filter(t=>t.tipo==="saida").reduce((s,t)=>s+parseBRL(t.valor),0);
              return(
                <Card key={c.id} style={{padding:"14px 16px",border:`1.5px solid ${c.cor}33`}}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:44,height:44,borderRadius:12,background:c.logo?"transparent":c.cor+"22",border:`2px solid ${c.cor}44`,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
                      {c.logo?<img src={c.logo} alt="" style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<span style={{fontSize:22}}>🏦</span>}
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <p style={{margin:0,fontSize:13,fontWeight:700,color:T.text}}>{c.nome}</p>
                      <p style={{margin:"1px 0 0",fontSize:10,color:T.muted}}>{c.banco||"Banco"} · {c.tipo}</p>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <p style={{margin:0,fontSize:16,fontWeight:800,color:saldoAtual>=0?T.green:T.red}}>{fmt(saldoAtual)}</p>
                      <p style={{margin:"1px 0 0",fontSize:9,color:T.muted}}>saldo atual</p>
                    </div>
                    <button onClick={()=>setContas(cs=>cs.filter(x=>x.id!==c.id))} style={{padding:"5px 7px",background:T.redL,border:`1px solid ${T.red}33`,borderRadius:7,cursor:"pointer",fontSize:11,color:T.red,fontFamily:"inherit"}}>🗑</button>
                  </div>
                </Card>
              );
            })}
            {/* Modal nova conta */}
            {novaContaModal&&(
              <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:9990,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
                <div style={{background:T.white,borderRadius:18,width:"100%",maxWidth:400,padding:"22px",boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                    <h3 style={{margin:0,fontSize:15,color:T.text}}>🏦 Nova Conta</h3>
                    <button onClick={()=>setNovaContaModal(false)} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:T.muted}}>×</button>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    <FInput label="Nome da conta" value={novaContaForm.nome} onChange={e=>setNovaContaForm(f=>({...f,nome:e.target.value}))} placeholder="Ex: Conta Itaú PF"/>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                      <FInput label="Banco" value={novaContaForm.banco} onChange={e=>setNovaContaForm(f=>({...f,banco:e.target.value}))} placeholder="Ex: Nubank"/>
                      <div>
                        <Lbl>Tipo</Lbl>
                        <select value={novaContaForm.tipo} onChange={e=>setNovaContaForm(f=>({...f,tipo:e.target.value}))} style={{width:"100%",padding:"10px 12px",border:`1.5px solid ${T.border}`,borderRadius:9,fontSize:14,color:T.text,background:T.white,outline:"none",fontFamily:"inherit"}}>
                          <option value="corrente">Corrente</option><option value="poupanca">Poupança</option><option value="digital">Digital</option><option value="investimento">Investimento</option>
                        </select>
                      </div>
                    </div>
                    <MInput label="Saldo inicial" value={novaContaForm.saldo} onChange={v=>setNovaContaForm(f=>({...f,saldo:v}))}/>
                    {/* Cor e logo */}
                    <div style={{display:"flex",gap:10,alignItems:"center"}}>
                      <div>
                        <Lbl>Cor</Lbl>
                        <input type="color" value={novaContaForm.cor} onChange={e=>setNovaContaForm(f=>({...f,cor:e.target.value}))} style={{width:44,height:36,border:`1.5px solid ${T.border}`,borderRadius:8,cursor:"pointer",padding:2}}/>
                      </div>
                      <div style={{flex:1}}>
                        <Lbl>Logo do banco (opcional)</Lbl>
                        <input type="file" accept="image/*" ref={logoContaRef} onChange={handleLogoContaUpload} style={{display:"none"}}/>
                        <div style={{display:"flex",gap:7,alignItems:"center"}}>
                          {novaContaForm.logo&&<img src={novaContaForm.logo} alt="" style={{width:32,height:32,objectFit:"contain",borderRadius:6}}/>}
                          <button onClick={()=>logoContaRef.current?.click()} style={{padding:"7px 12px",background:T.blueL,border:`1px solid ${T.blueM}`,borderRadius:8,cursor:"pointer",fontSize:11,fontWeight:600,color:T.blue,fontFamily:"inherit"}}>📁 {novaContaForm.logo?"Trocar":"Subir"}</button>
                          {novaContaForm.logo&&<button onClick={()=>setNovaContaForm(f=>({...f,logo:null}))} style={{padding:"7px 8px",background:T.redL,border:`1px solid ${T.red}33`,borderRadius:8,cursor:"pointer",fontSize:11,color:T.red,fontFamily:"inherit"}}>🗑</button>}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Hr/>
                  <div style={{display:"flex",gap:8}}>
                    <Btn v="primary" onClick={salvarConta}>✓ Adicionar</Btn>
                    <Btn v="ghost" onClick={()=>setNovaContaModal(false)}>Cancelar</Btn>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ABA TRANSAÇÕES */}
        {aba==="transacoes"&&(
          <>
            <button onClick={()=>setNovaTrans(true)} style={{width:"100%",padding:"12px",background:T.greenL,border:`1.5px solid ${T.green}44`,borderRadius:11,cursor:"pointer",fontSize:13,fontWeight:700,color:T.green,fontFamily:"inherit"}}>+ Lançar Receita / Despesa</button>
            {novaTrans&&(
              <Card>
                <p style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:T.text}}>Novo Lançamento</p>
                <div style={{display:"grid",gap:10}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    {[{id:"entrada",l:"↑ Receita",c:T.green,bg:T.greenL},{id:"saida",l:"↓ Despesa",c:T.red,bg:T.redL}].map(t=>(
                      <button key={t.id} onClick={()=>setTransForm(f=>({...f,tipo:t.id}))} style={{padding:"10px",border:`2px solid ${transForm.tipo===t.id?t.c:T.border}`,borderRadius:9,background:transForm.tipo===t.id?t.bg:T.white,cursor:"pointer",fontSize:12,fontWeight:transForm.tipo===t.id?700:500,color:transForm.tipo===t.id?t.c:T.text2,fontFamily:"inherit"}}>{t.l}</button>
                    ))}
                  </div>
                  <FInput label="Descrição" value={transForm.descricao} onChange={e=>setTransForm(f=>({...f,descricao:e.target.value}))} placeholder="Ex: Honorários Caso Silva"/>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <MInput label="Valor" value={transForm.valor} onChange={v=>setTransForm(f=>({...f,valor:v}))}/>
                    <FInput label="Data" type="date" value={transForm.data} onChange={e=>setTransForm(f=>({...f,data:e.target.value}))}/>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <div>
                      <Lbl>Conta</Lbl>
                      <select value={transForm.contaId} onChange={e=>setTransForm(f=>({...f,contaId:e.target.value}))} style={{width:"100%",padding:"10px 12px",border:`1.5px solid ${T.border}`,borderRadius:9,fontSize:14,color:T.text,background:T.white,outline:"none",fontFamily:"inherit"}}>
                        <option value="">Selecionar</option>
                        {contas.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}
                      </select>
                    </div>
                    <FInput label="Categoria" value={transForm.categoria} onChange={e=>setTransForm(f=>({...f,categoria:e.target.value}))} placeholder="Ex: Honorários"/>
                  </div>
                </div>
                <Hr/>
                <div style={{display:"flex",gap:8}}>
                  <Btn v={transForm.tipo==="entrada"?"green":"danger"} onClick={salvarTrans}>✓ Salvar</Btn>
                  <Btn v="ghost" onClick={()=>setNovaTrans(false)}>Cancelar</Btn>
                </div>
              </Card>
            )}
            {transacoes.length===0&&!novaTrans&&<Card style={{textAlign:"center",padding:"28px",color:T.muted}}><p style={{fontSize:28,margin:"0 0 6px"}}>💸</p><p style={{fontSize:12}}>Nenhum lançamento. Registre receitas e despesas.</p></Card>}
            {transacoes.slice(0,20).map(t=>{
              const conta=contas.find(c=>c.id===t.contaId);
              return(
                <Card key={t.id} accent={t.tipo==="entrada"?T.green:T.red} style={{padding:"10px 13px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:32,height:32,borderRadius:8,background:t.tipo==="entrada"?T.greenL:T.redL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{t.tipo==="entrada"?"↑":"↓"}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <p style={{margin:0,fontSize:12,fontWeight:700,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.descricao}</p>
                      <p style={{margin:0,fontSize:10,color:T.muted}}>{dataBr(new Date(t.data+"T12:00:00"))}{conta?` · ${conta.nome}`:""}{t.categoria?` · ${t.categoria}`:""}</p>
                    </div>
                    <div style={{textAlign:"right",flexShrink:0}}>
                      <p style={{margin:0,fontSize:14,fontWeight:800,color:t.tipo==="entrada"?T.green:T.red}}>{t.tipo==="entrada"?"+":"-"}{fmt(parseBRL(t.valor))}</p>
                    </div>
                    <button onClick={()=>setTransacoes(ts=>ts.filter(x=>x.id!==t.id))} style={{padding:"4px 7px",background:T.redL,border:`1px solid ${T.red}33`,borderRadius:6,cursor:"pointer",fontSize:10,color:T.red,fontFamily:"inherit"}}>🗑</button>
                  </div>
                </Card>
              );
            })}
          </>
        )}

        {/* ABA ORÇAMENTO */}
        {aba==="orcamento"&&(
          <Card style={{textAlign:"center",padding:"32px"}}>
            <p style={{fontSize:32,margin:"0 0 12px"}}>📋</p>
            <p style={{fontSize:14,fontWeight:700,color:T.text,margin:"0 0 8px"}}>Orçamento Mensal</p>
            <p style={{fontSize:12,color:T.muted,margin:"0 0 16px",lineHeight:1.6}}>Em breve: defina metas de receita por categoria, compare com o realizado e visualize o progresso do mês.</p>
            <Badge c={T.blue} bg={T.blueL}>Em desenvolvimento</Badge>
          </Card>
        )}
      </div>
    );
  };

  /* ══════ HISTÓRICO ══════ */
  const Historico=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {hist.length===0?<Card style={{textAlign:"center",padding:"40px",color:T.muted}}>Nenhuma proposta ainda.</Card>:hist.map(ent=>{
        const ar=AREAS.find(a=>a.id===ent.form.area);
        return(
          <Card key={ent.id} style={{padding:"11px 13px",cursor:"pointer"}} onClick={()=>setPropVis(ent)}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:32,height:32,borderRadius:8,background:ar?.cor+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{ar?.icon||"📋"}</div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{margin:0,fontSize:12,fontWeight:700,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{ent.form.cliente||"—"}</p>
                <p style={{margin:"1px 0 0",fontSize:10,color:T.muted}}>{ar?.label} · {dataBr(new Date(ent.data))} · <strong style={{color:T.blue}}>{fmt(ent.res.liq)}</strong></p>
              </div>
              <div style={{display:"flex",gap:5}}>
                <button onClick={e=>{e.stopPropagation();abrirShare(ent);}} style={{padding:"5px 8px",background:T.blueL,border:`1px solid ${T.blueM}`,borderRadius:7,cursor:"pointer",fontSize:11,color:T.blue,fontFamily:"inherit"}}>📤</button>
                <button onClick={e=>{e.stopPropagation();setHist(h=>h.filter(x=>x.id!==ent.id));}} style={{padding:"5px 7px",background:T.redL,border:`1px solid ${T.red}33`,borderRadius:7,cursor:"pointer",fontSize:11,color:T.red,fontFamily:"inherit"}}>🗑</button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );

  /* ══════ CONFIG ══════ */
  const renderConfig=()=>(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{background:T.blueL,borderRadius:10,padding:"10px 14px",display:"flex",gap:10,alignItems:"center",fontSize:12,color:T.blue,border:`1px solid ${T.blueM}`}}>
        <span style={{fontSize:16}}>💾</span><span>Dados salvos <strong>no seu dispositivo</strong>. Sem servidor. Sem cadastro.</span>
      </div>
      <Card>
        <p style={{margin:"0 0 12px",fontSize:13,fontWeight:700,color:T.text}}>🏛️ Identidade do Escritório</p>
        <div style={{display:"grid",gap:10}}>
          <FInput label="Nome do Escritório" value={sett.nomeEscritorio} onChange={e=>setSt("nomeEscritorio",e.target.value)} placeholder="Nome Advocacia"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <FInput label="CNPJ" value={sett.cnpj} onChange={e=>setSt("cnpj",e.target.value)} placeholder="00.000.000/0001-00"/>
            <FInput label="Cidade/Comarca" value={sett.enderecoEscritorio} onChange={e=>setSt("enderecoEscritorio",e.target.value)} placeholder="São Paulo/SP"/>
          </div>
          <FInput label="Rodapé das propostas" value={sett.rodape} onChange={e=>setSt("rodape",e.target.value)} rows={2}/>
        </div>
      </Card>
      <Card>
        <p style={{margin:"0 0 10px",fontSize:13,fontWeight:700,color:T.text}}>🖼️ Logomarca</p>
        <input type="file" accept="image/*" ref={logoRef} onChange={e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setSt("logo",ev.target.result);r.readAsDataURL(f);}} style={{display:"none"}}/>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:80,height:52,border:`2px dashed ${T.border}`,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",background:"#f8fafc",overflow:"hidden",flexShrink:0}}>{sett.logo?<img src={sett.logo} alt="logo" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}}/>:<span style={{color:T.muted,fontSize:22}}>🖼️</span>}</div>
          <div style={{display:"flex",gap:7}}>
            <Btn v="outline" sm onClick={()=>logoRef.current?.click()}>📁 Subir</Btn>
            {sett.logo&&<Btn v="danger" sm onClick={()=>setSt("logo",null)}>🗑</Btn>}
          </div>
        </div>
      </Card>
      <button onClick={()=>{if(window.confirm("Apagar TODOS os dados?")){"hf3_hist,hf3_recs,hf3_clientes,hf3_contas,hf3_trans,hf3_settings,hf3_pgto,hf3_onb".split(",").forEach(k=>localStorage.removeItem(k));window.location.reload();}}} style={{padding:"10px",background:T.redL,color:T.red,border:`1px solid ${T.red}33`,borderRadius:10,cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600}}>🗑 Apagar todos os dados</button>
      <button onClick={()=>{LS.set("onb",false);window.location.reload();}} style={{padding:"10px",background:"transparent",color:T.muted,border:`1px solid ${T.border}`,borderRadius:10,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>↩ Ver tela de boas-vindas novamente</button>
    </div>
  );

  /* ══════ IA PANEL ══════ */
  const IaPanel=()=>(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:9985,display:"flex",alignItems:"stretch",justifyContent:"flex-end"}}>
      <div style={{background:T.white,width:"100%",maxWidth:440,display:"flex",flexDirection:"column",boxShadow:"-4px 0 40px rgba(0,0,0,.12)"}}>
        <div style={{background:`linear-gradient(135deg,${T.blue},${T.blue2})`,padding:"14px 18px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
          <div style={{width:36,height:36,borderRadius:10,background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🤖</div>
          <div style={{flex:1}}><p style={{margin:0,fontSize:13,fontWeight:700,color:"#fff"}}>Assistente Jurídico IA</p><p style={{margin:0,fontSize:10,color:"rgba(255,255,255,.7)"}}>Análise · PDF · Imagens · OAB 2025</p></div>
          <button onClick={()=>setIaPanel(false)} style={{background:"none",border:"none",color:"rgba(255,255,255,.7)",fontSize:22,cursor:"pointer",lineHeight:1}}>×</button>
        </div>
        {!iaResult&&!iaLoading&&chatMsgs.length===0&&(
          <div style={{padding:"12px",borderBottom:`1px solid ${T.border}`,flexShrink:0}}>
            <button onClick={analisarIA} style={{width:"100%",padding:"10px",background:T.blueL,border:`1.5px solid ${T.blueM}`,borderRadius:10,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:8,color:T.blue,fontSize:12,fontWeight:700}}>
              <span style={{fontSize:18}}>🔍</span> Analisar melhor forma de cobrar neste caso
            </button>
          </div>
        )}
        {(iaLoading||iaResult||iaErr)&&(
          <div style={{padding:"12px",borderBottom:`1px solid ${T.border}`,flexShrink:0,maxHeight:260,overflowY:"auto"}}>
            {iaLoading&&<div style={{textAlign:"center",padding:"16px"}}><div style={{height:3,background:T.border,borderRadius:2,overflow:"hidden",marginBottom:10}}><div style={{height:"100%",width:"60%",background:T.blue,borderRadius:2,animation:"slide 1.5s ease infinite"}}/></div><style>{`@keyframes slide{0%{margin-left:-60%}100%{margin-left:100%}}`}</style><p style={{color:T.muted,fontSize:12,margin:0}}>Analisando…</p></div>}
            {iaErr&&<div style={{background:T.redL,borderRadius:8,padding:"10px 12px",border:`1px solid ${T.red}33`}}><p style={{margin:"0 0 8px",fontSize:12,color:T.red}}>{iaErr}</p><button onClick={analisarIA} style={{padding:"6px 12px",background:T.blue,color:"#fff",border:"none",borderRadius:7,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Tentar novamente</button></div>}
            {iaResult&&!iaResult.erro&&(
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  <div style={{background:T.blueL,borderRadius:9,padding:"9px",textAlign:"center",border:`1px solid ${T.blueM}`}}><p style={{margin:"0 0 2px",fontSize:9,color:T.blue,textTransform:"uppercase",fontWeight:700}}>Recomendado</p><p style={{margin:0,fontSize:12,fontWeight:800,color:T.blue}}>{iaResult.modalidade_recomendada==="prolabore"?"⏱️ Pro Labore":iaResult.modalidade_recomendada==="percentual"?"📊 Percentual":"🔀 Misto"}</p></div>
                  <div style={{background:T.greenL,borderRadius:9,padding:"9px",textAlign:"center",border:`1px solid ${T.green}33`}}><p style={{margin:"0 0 2px",fontSize:9,color:T.green,textTransform:"uppercase",fontWeight:700}}>Viabilidade</p><p style={{margin:0,fontSize:17,fontWeight:800,color:T.green}}>{iaResult.score_viabilidade}/10</p></div>
                </div>
                <div style={{background:"#f8fafc",borderRadius:8,padding:"9px 11px",border:`1px solid ${T.border}`,fontSize:11,color:T.text2,lineHeight:1.7}}>{iaResult.justificativa}</div>
                {iaResult.alerta&&<div style={{background:T.goldL,borderRadius:8,padding:"8px 11px",fontSize:11,color:T.gold,border:`1px solid ${T.gold}33`}}>⚠️ {iaResult.alerta}</div>}
                {iaResult.dicas?.map((d,i)=><p key={i} style={{margin:"0 0 3px",fontSize:10,color:T.text2,display:"flex",gap:5}}><span style={{color:T.blue,fontWeight:700,flexShrink:0}}>{i+1}.</span>{d}</p>)}
                <button onClick={()=>{if(iaResult.modalidade_recomendada)set("tipoHonorario",iaResult.modalidade_recomendada);if(iaResult.percentual_sugerido>0)set(iaResult.modalidade_recomendada==="misto"?"percentualMisto":"percentualExito",String(iaResult.percentual_sugerido));setIaPanel(false);setTela("calc");}} style={{padding:"9px",background:T.blue,color:"#fff",border:"none",borderRadius:9,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>✅ Aplicar no formulário</button>
                <button onClick={()=>{setIaResult(null);setIaErr("");analisarIA();}} style={{padding:"7px",background:T.white,color:T.muted,border:`1px solid ${T.border}`,borderRadius:8,fontSize:10,cursor:"pointer",fontFamily:"inherit"}}>🔄 Reanalisar</button>
              </div>
            )}
          </div>
        )}
        <div style={{flex:1,overflowY:"auto",padding:"10px 12px",display:"flex",flexDirection:"column",gap:8,minHeight:0}}>
          <input ref={fileRef} type="file" accept=".pdf,image/*" onChange={handleFile} style={{display:"none"}}/>
          {chatMsgs.length===0&&(
            <div style={{textAlign:"center",padding:"12px 0"}}>
              <button onClick={()=>fileRef.current?.click()} style={{width:"100%",padding:"11px",background:T.blueL,border:`2px dashed ${T.blueM}`,borderRadius:10,cursor:"pointer",fontFamily:"inherit",marginBottom:10,display:"flex",alignItems:"center",gap:10,color:T.blue,justifyContent:"center"}} onMouseEnter={e=>e.currentTarget.style.borderColor=T.blue} onMouseLeave={e=>e.currentTarget.style.borderColor=T.blueM}>
                <span style={{fontSize:20}}>📄</span><div style={{textAlign:"left"}}><p style={{margin:0,fontSize:11,fontWeight:700}}>Subir PDF ou imagem para análise</p><p style={{margin:0,fontSize:9,color:T.slate}}>Contrato · Petição · Citação · Tabela OAB</p></div>
              </button>
              {["Qual o valor justo para este caso?","Pro labore ou percentual aqui?","Risco de cobrar só por êxito?","Posso cobrar honorários em criminal?"].map(s=>(
                <button key={s} onClick={()=>setChatInput(s)} style={{width:"100%",padding:"8px 10px",background:T.white,border:`1px solid ${T.border}`,borderRadius:8,fontSize:10,color:T.text2,cursor:"pointer",fontFamily:"inherit",textAlign:"left",marginBottom:5,transition:"border-color .2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=T.blue} onMouseLeave={e=>e.currentTarget.style.borderColor=T.border}>💬 {s}</button>
              ))}
            </div>
          )}
          {chatMsgs.map((m,i)=>(
            <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
              <div style={{maxWidth:"88%",padding:"9px 12px",borderRadius:m.role==="user"?"12px 12px 3px 12px":"12px 12px 12px 3px",background:m.role==="user"?T.blue:T.bg,border:`1px solid ${m.role==="user"?"transparent":T.border}`,fontSize:12,color:m.role==="user"?"#fff":T.text,lineHeight:1.7}}>
                {m._prev&&<img src={m._prev} alt="" style={{maxWidth:"100%",borderRadius:6,marginBottom:6,display:"block"}}/>}
                <span style={{whiteSpace:"pre-wrap"}}>{m._ex||m.content}</span>
              </div>
            </div>
          ))}
          {chatLoading&&<div style={{display:"flex",justifyContent:"flex-start"}}><div style={{background:T.bg,border:`1px solid ${T.border}`,padding:"10px 14px",borderRadius:"12px 12px 12px 3px",fontSize:16,color:T.muted,letterSpacing:3}}>···</div></div>}
          <div ref={chatEndRef}/>
        </div>
        <div style={{padding:"9px 12px",borderTop:`1px solid ${T.border}`,flexShrink:0,background:T.white}}>
          {chatFile&&(<div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:T.blueL,borderRadius:8,marginBottom:7,border:`1px solid ${T.blueM}`}}>
            {chatFile.preview?<img src={chatFile.preview} alt="" style={{width:28,height:28,objectFit:"cover",borderRadius:4,flexShrink:0}}/>:<span style={{fontSize:18,flexShrink:0}}>📄</span>}
            <span style={{flex:1,fontSize:10,color:T.blue,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:600}}>{chatFile.nome}</span>
            <button onClick={()=>setChatFile(null)} style={{background:"none",border:"none",color:T.muted,fontSize:16,cursor:"pointer",lineHeight:1,flexShrink:0}}>×</button>
          </div>)}
          <div style={{display:"flex",gap:6,alignItems:"flex-end"}}>
            <button onClick={()=>fileRef.current?.click()} style={{width:34,height:34,background:chatFile?T.blueM:T.bg,border:`1.5px solid ${chatFile?T.blue:T.border}`,borderRadius:"50%",cursor:"pointer",fontSize:15,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>📎</button>
            <textarea value={chatInput} onChange={e=>setChatInput(e.target.value)} rows={1} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();enviarChat();}}} placeholder="Pergunte ou suba um arquivo…" style={{flex:1,padding:"8px 11px",border:`1.5px solid ${T.border}`,borderRadius:18,fontSize:12,color:T.text,background:T.bg,outline:"none",fontFamily:"inherit",resize:"none",lineHeight:1.5,maxHeight:80}}/>
            <button onClick={enviarChat} disabled={(!chatInput.trim()&&!chatFile)||chatLoading} style={{width:34,height:34,background:(!chatInput.trim()&&!chatFile)||chatLoading?T.border:T.blue,color:"#fff",border:"none",borderRadius:"50%",cursor:(!chatInput.trim()&&!chatFile)||chatLoading?"not-allowed":"pointer",fontSize:15,flexShrink:0}}>↑</button>
          </div>
        </div>
      </div>
    </div>
  );

  /* ══════ ONBOARDING ══════ */
  if(onb) return(
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${T.blueL},${T.white})`,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px",fontFamily:"-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif"}}>
      <div style={{maxWidth:400,width:"100%"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:72,height:72,background:`linear-gradient(135deg,${T.blue},${T.blue2})`,borderRadius:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 14px",boxShadow:`0 8px 24px ${T.blue}44`}}>⚖️</div>
          <h1 style={{margin:"0 0 4px",fontSize:26,fontWeight:900,color:T.text,letterSpacing:"-.02em"}}>HonorFácil</h1>
          <p style={{margin:0,fontSize:13,color:T.muted}}>Calculadora Profissional de Honorários</p>
        </div>
        <div style={{background:T.white,borderRadius:18,border:`1px solid ${T.border}`,padding:"6px 0",marginBottom:18,boxShadow:"0 4px 20px rgba(0,0,0,.07)"}}>
          {[{icon:"⚖️",t:"Precifique com segurança",d:"Pro labore, percentual ou misto com tabela OAB em 3 min."},{icon:"📜",t:"Contratos automáticos",d:"Contrato, procuração e hipossuficiência preenchidos na hora."},{icon:"🤖",t:"IA Jurídica integrada",d:"Suba PDFs ou fotos do caso e a IA sugere como cobrar."},{icon:"💰",t:"Finanças do escritório",d:"Controle contas, receitas, despesas e recebimentos."}].map((s,i,a)=>(
            <div key={i} style={{display:"flex",gap:13,padding:"13px 17px",borderBottom:i<a.length-1?`1px solid ${T.border}`:"none",alignItems:"flex-start"}}>
              <div style={{width:38,height:38,borderRadius:11,background:T.blueL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{s.icon}</div>
              <div><p style={{margin:"0 0 2px",fontSize:13,fontWeight:700,color:T.text}}>{s.t}</p><p style={{margin:0,fontSize:11,color:T.muted,lineHeight:1.5}}>{s.d}</p></div>
            </div>
          ))}
        </div>
        <div style={{background:T.greenL,border:`1px solid ${T.green}33`,borderRadius:12,padding:"10px 15px",marginBottom:18,display:"flex",alignItems:"center",gap:10,fontSize:12,color:T.green}}>
          <span style={{fontSize:18}}>🔒</span><span><strong>Sem cadastro, sem login, sem nuvem.</strong><br/>Tudo fica só no seu dispositivo.</span>
        </div>
        <button onClick={()=>{setOnb(false);LS.set("onb",true);}} style={{width:"100%",padding:"15px",background:`linear-gradient(135deg,${T.blue},${T.blue2})`,color:"#fff",border:"none",borderRadius:14,fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 16px ${T.blue}44`,transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow=`0 8px 24px ${T.blue}55`;}} onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow=`0 4px 16px ${T.blue}44`;}}>
          Começar agora — grátis →
        </button>
      </div>
    </div>
  );

  /* ══════ NAV ══════ */
  const NAV=[
    {id:"dashboard",icon:"🏠",label:"Início"},
    {id:"calc",     icon:"📝",label:"Calcular"},
    {id:"recs",     icon:"💰",label:"Receber", badge:atrasados.length||null},
    {id:"financas", icon:"🏦",label:"Finanças"},
    {id:"config",   icon:"⚙️",label:"Config."},
  ];
  const titulos={dashboard:"HonorFácil",calc:"Calculadora",recs:"Recebimentos",hist:"Histórico",relat:"Relatórios",financas:"Finanças",config:"Configurações"};

  /* ══════ RENDER PRINCIPAL ══════ */
  return(
    <div style={{minHeight:"100vh",background:T.bg,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",color:T.text,maxWidth:480,margin:"0 auto"}}>

      {/* MODAIS */}
      {shareData&&<ModalShare {...shareData} onClose={()=>setShareData(null)}/>}
      {docView&&<ModalDoc {...docView} onClose={()=>setDocView(null)}/>}
      {iaPanel&&<IaPanel/>}

      {/* Modal proposta do histórico */}
      {propVis&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:9990,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"16px",overflowY:"auto"}}>
          <div style={{background:T.white,borderRadius:16,width:"100%",maxWidth:640,padding:"20px",boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <h3 style={{margin:0,color:T.text,fontSize:14}}>📋 {propVis.form.cliente}</h3>
              <button onClick={()=>setPropVis(null)} style={{background:"none",border:"none",color:T.muted,fontSize:22,cursor:"pointer",lineHeight:1}}>×</button>
            </div>
            <PreviewProp f={propVis.form} r={propVis.res} p={propVis.parcelas} p1={propVis.parcela} m={propVis.mult} sett={sett}/>
            <div style={{display:"flex",gap:8,marginTop:14,flexWrap:"wrap"}}>
              <Btn v="primary" sm onClick={()=>abrirShare(propVis)}>📤 Compartilhar</Btn>
              {propVis.contrato&&<Btn v="outline" sm onClick={()=>setDocView({titulo:"Contrato",conteudo:propVis.contrato})}>📜 Contrato</Btn>}
              {propVis.procuracao&&<Btn v="outline" sm onClick={()=>setDocView({titulo:"Procuração",conteudo:propVis.procuracao})}>📋 Procuração</Btn>}
              {propVis.hipo&&<Btn v="ghost" sm onClick={()=>setDocView({titulo:"Hipossuficiência",conteudo:propVis.hipo})}>📄 Hipo</Btn>}
              <Btn v="ghost" sm onClick={()=>setPropVis(null)}>Fechar</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Modal contrato fechado? */}
      {contratoModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:9989,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div style={{background:T.white,borderRadius:18,width:"100%",maxWidth:400,padding:"24px",boxShadow:"0 20px 60px rgba(0,0,0,.2)"}}>
            <div style={{textAlign:"center",marginBottom:16}}>
              <p style={{fontSize:44,margin:"0 0 8px"}}>🤝</p>
              <h2 style={{margin:"0 0 6px",fontSize:17,color:T.text}}>Contrato foi fechado?</h2>
              <p style={{margin:0,fontSize:13,color:T.text2}}><strong>{contratoModal.form.cliente}</strong> aceitou <strong style={{color:T.blue}}>{fmt(contratoModal.res.liq)}</strong>?</p>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              <Btn v="green" full onClick={()=>setContratoModal(null)}>✅ Sim — registrado com sucesso</Btn>
              <button onClick={()=>{abrirWA(`Olá *${contratoModal.form.cliente}*! Passando para confirmar o retorno sobre a proposta de ${fmt(contratoModal.res.liq)}. Qualquer dúvida estou à disposição! 😊`);setContratoModal(null);}} style={{padding:"11px",background:T.whats,color:"#fff",border:"none",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>💬 Ainda não — Enviar follow-up</button>
              <Btn v="ghost" full onClick={()=>setContratoModal(null)}>Fechar</Btn>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={{padding:"13px 18px 11px",background:T.white,borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 1px 8px rgba(0,0,0,.05)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {sett.logo?<img src={sett.logo} alt="logo" style={{height:26,maxWidth:80,objectFit:"contain",borderRadius:4}}/>:(
            <div style={{width:26,height:26,borderRadius:7,background:`linear-gradient(135deg,${T.blue},${T.blue2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>⚖️</div>
          )}
          <div>
            <p style={{margin:0,fontSize:15,fontWeight:800,color:T.text,letterSpacing:"-.01em"}}>{sett.nomeEscritorio||"HonorFácil"}</p>
            {tela!=="dashboard"&&<p style={{margin:0,fontSize:10,color:T.muted}}>{titulos[tela]||""}</p>}
          </div>
        </div>
        <div style={{display:"flex",gap:7}}>
          <button onClick={()=>setIaPanel(true)} style={{width:32,height:32,borderRadius:8,background:T.purpleL,border:`1px solid ${T.purple}33`,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}} title="IA Jurídica">🤖</button>
          {(tela==="dashboard"||tela==="hist")&&<button onClick={()=>setTela("hist")} style={{width:32,height:32,borderRadius:8,background:T.goldL,border:`1px solid ${T.gold}33`,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}} title="Histórico">📂</button>}
          {(tela==="dashboard"||tela==="relat")&&<button onClick={()=>setTela("relat")} style={{width:32,height:32,borderRadius:8,background:T.blueL,border:`1px solid ${T.blueM}`,cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}} title="Relatórios">📊</button>}
        </div>
      </div>

      {/* CONTEÚDO */}
      <div style={{padding:"16px 18px",paddingBottom:90}}>
        {tela==="dashboard"&&<Dashboard/>}
        {tela==="calc"    &&renderCalc()}
        {tela==="recs"    &&renderRecs()}
        {tela==="hist"    &&<Historico/>}
        {tela==="relat"   &&<Relatorios/>}
        {tela==="financas"&&renderFinancas()}
        {tela==="config"  &&renderConfig()}
      </div>

      {/* BOTTOM NAV */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:T.white,borderTop:`1px solid ${T.border}`,display:"flex",zIndex:200,boxShadow:"0 -2px 16px rgba(0,0,0,.07)"}}>
        {NAV.map(n=>(
          <button key={n.id} onClick={()=>setTela(n.id)} style={{flex:1,padding:"9px 4px 11px",background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,position:"relative"}}>
            <span style={{fontSize:20,transition:"transform .2s",transform:tela===n.id?"scale(1.1)":"scale(1)"}}>{n.icon}</span>
            <span style={{fontSize:9,fontWeight:tela===n.id?700:400,color:tela===n.id?T.blue:T.muted}}>{n.label}</span>
            {n.badge?<span style={{position:"absolute",top:5,right:"50%",transform:"translateX(8px)",background:T.red,color:"#fff",fontSize:8,fontWeight:800,padding:"1px 4px",borderRadius:8,minWidth:14,textAlign:"center"}}>{n.badge}</span>:null}
            {tela===n.id&&<div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",width:20,height:2,background:T.blue,borderRadius:1}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}
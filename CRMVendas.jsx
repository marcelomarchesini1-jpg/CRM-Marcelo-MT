import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Kanban, Users, Building2, CheckSquare, Plus, Search, X,
  Phone, Mail, ChevronLeft, ChevronRight, Trash2, Pencil, RotateCcw, Check,
  Milestone,
} from "lucide-react";

/* ---------------------------------- tokens --------------------------------- */

const FONT_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
  :root {
    --paper: #F5F4EF;
    --ink: #1B2321;
    --ink-soft: #6B756E;
    --line: #DEDFD3;
    --surface: #FFFFFF;
    --emerald: #1F6F54;
    --amber: #C1811F;
    --brick: #A8452F;
  }
  body, input, select, textarea, button { font-family: 'Inter', sans-serif; }
  .font-display { font-family: 'Fraunces', serif; }
  .font-body { font-family: 'Inter', sans-serif; }
  .font-mono { font-family: 'IBM Plex Mono', monospace; }
  ::-webkit-scrollbar { height: 6px; width: 6px; }
  ::-webkit-scrollbar-thumb { background: var(--line); border-radius: 4px; }
`;

const STAGES = [
  { id: "lead", label: "Lead", color: "#8B93A6" },
  { id: "qualificado", label: "Qualificado", color: "#5B87A6" },
  { id: "proposta", label: "Proposta", color: "#C1811F" },
  { id: "negociacao", label: "Negociação", color: "#C1592F" },
  { id: "ganho", label: "Ganho", color: "#1F6F54" },
  { id: "perdido", label: "Perdido", color: "#8A8577" },
];
const FUNNEL_STAGES = STAGES.slice(0, 5);
const stageIndex = (id) => FUNNEL_STAGES.findIndex((s) => s.id === id);

const NAV = [
  { id: "dashboard", label: "Painel", icon: LayoutDashboard },
  { id: "pipeline", label: "Pipeline", icon: Kanban },
  { id: "contacts", label: "Contatos", icon: Users },
  { id: "companies", label: "Empresas", icon: Building2 },
  { id: "tasks", label: "Tarefas", icon: CheckSquare },
];

/* ---------------------------------- helpers --------------------------------- */

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const currency = (n) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n || 0);

const todayISO = () => new Date().toISOString().slice(0, 10);

const shortDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
};

const sameMonth = (ts, ref) => {
  const d = new Date(ts);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
};

/* ------------------------------- persistence -------------------------------- */

const KEYS = { companies: "crm:companies", contacts: "crm:contacts", deals: "crm:deals", tasks: "crm:tasks" };

async function loadEntity(name) {
  try {
    const res = await window.storage.get(KEYS[name], false);
    return res ? JSON.parse(res.value) : null;
  } catch (e) {
    return null;
  }
}
async function saveEntity(name, data) {
  try {
    await window.storage.set(KEYS[name], JSON.stringify(data), false);
  } catch (e) {
    console.error("Falha ao salvar", name, e);
  }
}

function seedData() {
  const companies = [
    { id: "c1", name: "Horizonte Móveis", industry: "Varejo", website: "horizontemoveis.com.br", notes: "", createdAt: Date.now() },
    { id: "c2", name: "Nortel Engenharia", industry: "Construção", website: "nortelengenharia.com.br", notes: "", createdAt: Date.now() },
    { id: "c3", name: "Vero Contabilidade", industry: "Serviços financeiros", website: "verocontabil.com.br", notes: "", createdAt: Date.now() },
  ];
  const contacts = [
    { id: "p1", name: "Marina Alves", role: "Compradora", email: "marina@horizontemoveis.com.br", phone: "(11) 98888-1234", companyId: "c1", createdAt: Date.now() },
    { id: "p2", name: "Diego Ferraz", role: "Diretor de operações", email: "diego@nortelengenharia.com.br", phone: "(11) 97777-5678", companyId: "c2", createdAt: Date.now() },
    { id: "p3", name: "Renata Souza", role: "CFO", email: "renata@verocontabil.com.br", phone: "(11) 96666-9012", companyId: "c3", createdAt: Date.now() },
  ];
  const deals = [
    { id: "d1", title: "Licença anual — 40 usuários", companyId: "c1", contactId: "p1", value: 18000, stage: "lead", expectedClose: todayISO(), notes: "", createdAt: Date.now(), closedAt: null },
    { id: "d2", title: "Renovação de contrato", companyId: "c2", contactId: "p2", value: 42000, stage: "proposta", expectedClose: todayISO(), notes: "", createdAt: Date.now(), closedAt: null },
    { id: "d3", title: "Implantação módulo fiscal", companyId: "c3", contactId: "p3", value: 27500, stage: "negociacao", expectedClose: todayISO(), notes: "", createdAt: Date.now(), closedAt: null },
    { id: "d4", title: "Plano starter", companyId: "c1", contactId: "p1", value: 6000, stage: "ganho", expectedClose: todayISO(), notes: "", createdAt: Date.now(), closedAt: Date.now() },
  ];
  const tasks = [
    { id: "t1", title: "Ligar para Marina sobre proposta", dueDate: todayISO(), relatedDealId: "d1", completed: false, createdAt: Date.now() },
    { id: "t2", title: "Enviar contrato revisado", dueDate: todayISO(), relatedDealId: "d2", completed: false, createdAt: Date.now() },
    { id: "t3", title: "Follow-up pós-reunião", dueDate: todayISO(), relatedDealId: "d3", completed: true, createdAt: Date.now() },
  ];
  return { companies, contacts, deals, tasks };
}

/* ------------------------------ small ui pieces ------------------------------ */

function KpiCard({ label, value, sub, accent }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderTop: `3px solid ${accent}` }}>
      <div className="font-body text-xs uppercase tracking-wide" style={{ color: "var(--ink-soft)" }}>{label}</div>
      <div className="font-mono text-2xl mt-1" style={{ color: "var(--ink)" }}>{value}</div>
      <div className="font-body text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{sub}</div>
    </div>
  );
}

function FunnelChart({ deals }) {
  const counts = FUNNEL_STAGES.map((s) => deals.filter((d) => d.stage === s.id).length);
  const values = FUNNEL_STAGES.map((s) => deals.filter((d) => d.stage === s.id).reduce((sum, d) => sum + Number(d.value || 0), 0));
  const max = Math.max(...counts, 1);
  const widths = counts.map((c) => 14 + (c / max) * 86);

  return (
    <div>
      <div>
        {FUNNEL_STAGES.map((s, i) => {
          const topW = widths[i];
          const botW = i < widths.length - 1 ? widths[i + 1] : widths[i];
          const boxW = Math.max(topW, botW);
          const tl = ((boxW - topW) / 2 / boxW) * 100;
          const tr = 100 - tl;
          const bl = ((boxW - botW) / 2 / boxW) * 100;
          const br = 100 - bl;
          return (
            <div key={s.id} style={{ width: "100%", height: 44 }}>
              <div
                style={{
                  width: boxW + "%",
                  height: "100%",
                  margin: "0 auto",
                  background: s.color,
                  clipPath: `polygon(${tl}% 0%, ${tr}% 0%, ${br}% 100%, ${bl}% 100%)`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
        {FUNNEL_STAGES.map((s, i) => (
          <div key={s.id} className="flex items-start gap-2">
            <span className="mt-1 rounded-full flex-shrink-0" style={{ width: 8, height: 8, background: s.color }} />
            <div>
              <div className="font-body text-xs" style={{ color: "var(--ink-soft)" }}>{s.label}</div>
              <div className="font-mono text-sm" style={{ color: "var(--ink)" }}>{counts[i]} · {currency(values[i])}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewHeader({ title, sub, onNew, newLabel }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl" style={{ color: "var(--ink)" }}>{title}</h1>
        <p className="font-body text-sm" style={{ color: "var(--ink-soft)" }}>{sub}</p>
      </div>
      {onNew && (
        <button onClick={onNew} className="flex items-center gap-1.5 px-3.5 py-2 rounded-full font-body text-sm text-white flex-shrink-0" style={{ background: "var(--ink)" }}>
          <Plus size={15} /> <span className="hidden sm:inline">{newLabel}</span>
        </button>
      )}
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="flex items-center gap-2 rounded-full px-3.5 py-2.5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <Search size={15} style={{ color: "var(--ink-soft)" }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none font-body text-sm"
        style={{ color: "var(--ink)" }}
      />
    </div>
  );
}

function RowActions({ onEdit, onDelete, confirming, onConfirm, onCancelConfirm }) {
  if (confirming) {
    return (
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={onDelete} className="font-body text-xs px-2 py-1 rounded-md text-white" style={{ background: "var(--brick)" }}>Excluir</button>
        <button onClick={onCancelConfirm} className="font-body text-xs px-2 py-1 rounded-md" style={{ color: "var(--ink-soft)" }}>Cancelar</button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 flex-shrink-0">
      <button onClick={onEdit} className="p-1.5" style={{ color: "var(--ink-soft)" }}><Pencil size={14} /></button>
      <button onClick={onConfirm} className="p-1.5" style={{ color: "var(--ink-soft)" }}><Trash2 size={14} /></button>
    </div>
  );
}

function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="rounded-2xl p-8 text-center" style={{ background: "var(--surface)", border: "1px dashed var(--line)" }}>
      <p className="font-display text-lg" style={{ color: "var(--ink)" }}>{title}</p>
      <p className="font-body text-sm mt-1.5 max-w-sm mx-auto" style={{ color: "var(--ink-soft)" }}>{message}</p>
      {actionLabel && (
        <button onClick={onAction} className="mt-4 px-4 py-2 rounded-full font-body text-sm text-white" style={{ background: "var(--ink)" }}>{actionLabel}</button>
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
      <style>{FONT_STYLE}</style>
      <p className="font-display text-lg" style={{ color: "var(--ink)" }}>Carregando…</p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" style={{ background: "rgba(27,35,33,0.5)" }} onClick={onClose}>
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl overflow-y-auto"
        style={{ background: "var(--surface)", maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 sticky top-0" style={{ background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
          <h3 className="font-display text-lg" style={{ color: "var(--ink)" }}>{title}</h3>
          <button onClick={onClose} style={{ color: "var(--ink-soft)" }}><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ----------------------------------- forms ----------------------------------- */

const inputClass = "w-full rounded-lg px-3 py-2 font-body text-sm outline-none bg-white";
const inputStyle = { border: "1px solid var(--line)", color: "var(--ink)" };

function Field({ label, children }) {
  return (
    <label className="block mb-3.5">
      <span className="font-body text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>{label}</span>
      {children}
    </label>
  );
}

function FormActions({ onCancel, onSave, disabled }) {
  return (
    <div className="flex gap-2 mt-4">
      <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg font-body text-sm" style={{ border: "1px solid var(--line)", color: "var(--ink-soft)" }}>Cancelar</button>
      <button onClick={onSave} disabled={disabled} className="flex-1 py-2.5 rounded-lg font-body text-sm text-white" style={{ background: disabled ? "#B7BBB4" : "var(--ink)" }}>Salvar</button>
    </div>
  );
}

function CompanyForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name: "", industry: "", website: "", notes: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div>
      <Field label="Nome da empresa"><input className={inputClass} style={inputStyle} value={form.name} onChange={set("name")} placeholder="Ex: Horizonte Móveis" /></Field>
      <Field label="Setor"><input className={inputClass} style={inputStyle} value={form.industry} onChange={set("industry")} placeholder="Ex: Varejo" /></Field>
      <Field label="Site"><input className={inputClass} style={inputStyle} value={form.website} onChange={set("website")} placeholder="empresa.com.br" /></Field>
      <Field label="Notas"><textarea className={inputClass} style={inputStyle} rows={3} value={form.notes} onChange={set("notes")} /></Field>
      <FormActions onCancel={onCancel} onSave={() => form.name.trim() && onSave(form)} disabled={!form.name.trim()} />
    </div>
  );
}

function ContactForm({ initial, companies, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name: "", role: "", email: "", phone: "", companyId: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div>
      <Field label="Nome"><input className={inputClass} style={inputStyle} value={form.name} onChange={set("name")} placeholder="Ex: Marina Alves" /></Field>
      <Field label="Cargo"><input className={inputClass} style={inputStyle} value={form.role} onChange={set("role")} placeholder="Ex: Compradora" /></Field>
      <Field label="Empresa">
        <select className={inputClass} style={inputStyle} value={form.companyId} onChange={set("companyId")}>
          <option value="">Sem empresa</option>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="E-mail"><input type="email" className={inputClass} style={inputStyle} value={form.email} onChange={set("email")} placeholder="nome@empresa.com" /></Field>
      <Field label="Telefone"><input className={inputClass} style={inputStyle} value={form.phone} onChange={set("phone")} placeholder="(11) 90000-0000" /></Field>
      <FormActions onCancel={onCancel} onSave={() => form.name.trim() && onSave(form)} disabled={!form.name.trim()} />
    </div>
  );
}

function DealForm({ initial, companies, contacts, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { title: "", companyId: "", contactId: "", value: "", stage: "lead", expectedClose: todayISO(), notes: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const availableContacts = contacts.filter((c) => !form.companyId || c.companyId === form.companyId);
  return (
    <div>
      <Field label="Título do negócio"><input className={inputClass} style={inputStyle} value={form.title} onChange={set("title")} placeholder="Ex: Licença anual — 40 usuários" /></Field>
      <Field label="Empresa">
        <select className={inputClass} style={inputStyle} value={form.companyId} onChange={set("companyId")}>
          <option value="">Sem empresa</option>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Contato">
        <select className={inputClass} style={inputStyle} value={form.contactId} onChange={set("contactId")}>
          <option value="">Sem contato</option>
          {availableContacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Valor (R$)"><input type="number" className={inputClass} style={inputStyle} value={form.value} onChange={set("value")} placeholder="0" /></Field>
      <Field label="Estágio">
        <select className={inputClass} style={inputStyle} value={form.stage} onChange={set("stage")}>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </Field>
      <Field label="Previsão de fechamento"><input type="date" className={inputClass} style={inputStyle} value={form.expectedClose} onChange={set("expectedClose")} /></Field>
      <Field label="Notas"><textarea className={inputClass} style={inputStyle} rows={3} value={form.notes} onChange={set("notes")} /></Field>
      <FormActions onCancel={onCancel} onSave={() => form.title.trim() && onSave({ ...form, value: Number(form.value) || 0 })} disabled={!form.title.trim()} />
    </div>
  );
}

function TaskForm({ initial, deals, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { title: "", dueDate: todayISO(), relatedDealId: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div>
      <Field label="Tarefa"><input className={inputClass} style={inputStyle} value={form.title} onChange={set("title")} placeholder="Ex: Ligar sobre a proposta" /></Field>
      <Field label="Data"><input type="date" className={inputClass} style={inputStyle} value={form.dueDate} onChange={set("dueDate")} /></Field>
      <Field label="Negócio relacionado">
        <select className={inputClass} style={inputStyle} value={form.relatedDealId} onChange={set("relatedDealId")}>
          <option value="">Nenhum</option>
          {deals.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </Field>
      <FormActions onCancel={onCancel} onSave={() => form.title.trim() && onSave(form)} disabled={!form.title.trim()} />
    </div>
  );
}

/* ---------------------------------- views ------------------------------------ */

function UpcomingTasks({ tasks, setView }) {
  const pending = tasks.filter((t) => !t.completed).sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || "")).slice(0, 5);
  return (
    <div className="rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-lg" style={{ color: "var(--ink)" }}>Próximas tarefas</h2>
        <button onClick={() => setView("tasks")} className="font-body text-xs flex items-center gap-1" style={{ color: "var(--ink-soft)" }}>
          ver todas <ChevronRight size={13} />
        </button>
      </div>
      {pending.length === 0 ? (
        <p className="font-body text-sm" style={{ color: "var(--ink-soft)" }}>Nenhuma tarefa pendente. 🎉</p>
      ) : (
        <ul className="space-y-2.5">
          {pending.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-2">
              <span className="font-body text-sm" style={{ color: "var(--ink)" }}>{t.title}</span>
              <span className="font-mono text-xs flex-shrink-0" style={{ color: t.dueDate < todayISO() ? "var(--brick)" : "var(--ink-soft)" }}>{shortDate(t.dueDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RecentDeals({ deals, companies, setView }) {
  const recent = [...deals].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";
  return (
    <div className="rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-lg" style={{ color: "var(--ink)" }}>Negócios recentes</h2>
        <button onClick={() => setView("pipeline")} className="font-body text-xs flex items-center gap-1" style={{ color: "var(--ink-soft)" }}>
          ver pipeline <ChevronRight size={13} />
        </button>
      </div>
      {recent.length === 0 ? (
        <p className="font-body text-sm" style={{ color: "var(--ink-soft)" }}>Nenhum negócio ainda.</p>
      ) : (
        <ul className="space-y-2.5">
          {recent.map((d) => {
            const st = STAGES.find((s) => s.id === d.stage);
            return (
              <li key={d.id} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-body text-sm truncate" style={{ color: "var(--ink)" }}>{d.title}</div>
                  <div className="font-body text-xs truncate" style={{ color: "var(--ink-soft)" }}>{companyName(d.companyId)}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-mono text-sm" style={{ color: "var(--ink)" }}>{currency(d.value)}</div>
                  <div className="font-body text-xs" style={{ color: st?.color }}>{st?.label}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Dashboard({ deals, tasks, companies, setView }) {
  const open = deals.filter((d) => d.stage !== "ganho" && d.stage !== "perdido");
  const openValue = open.reduce((s, d) => s + Number(d.value || 0), 0);
  const now = new Date();
  const wonThisMonth = deals.filter((d) => d.stage === "ganho" && d.closedAt && sameMonth(d.closedAt, now));
  const wonValue = wonThisMonth.reduce((s, d) => s + Number(d.value || 0), 0);
  const today = todayISO();
  const dueToday = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate <= today);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl" style={{ color: "var(--ink)" }}>Painel</h1>
        <p className="font-body text-sm" style={{ color: "var(--ink-soft)" }}>Visão geral do seu funil de vendas</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="Pipeline aberto" value={currency(openValue)} sub={`${open.length} negócios`} accent="#C1811F" />
        <KpiCard label="Negócios abertos" value={open.length} sub="em andamento" accent="#5B87A6" />
        <KpiCard label="Ganho no mês" value={currency(wonValue)} sub={`${wonThisMonth.length} fechados`} accent="#1F6F54" />
        <KpiCard label="Tarefas p/ hoje" value={dueToday.length} sub="pendentes" accent="#A8452F" />
      </div>
      <div className="rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
        <h2 className="font-display text-lg mb-4" style={{ color: "var(--ink)" }}>Funil</h2>
        <FunnelChart deals={deals} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <UpcomingTasks tasks={tasks} setView={setView} />
        <RecentDeals deals={deals} companies={companies} setView={setView} />
      </div>
    </div>
  );
}

function DealCard({ deal, company, contact, onEdit, onMove, onLost, onReopen }) {
  const st = STAGES.find((s) => s.id === deal.stage);
  const idx = stageIndex(deal.stage);
  const isActive = idx !== -1;
  const initials = (contact?.name || company?.name || "?").split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className="rounded-xl p-3 cursor-pointer" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderLeft: `3px solid ${st?.color}` }} onClick={onEdit}>
      <div className="font-body text-sm font-medium leading-snug" style={{ color: "var(--ink)" }}>{deal.title}</div>
      <div className="font-body text-xs mt-1 truncate" style={{ color: "var(--ink-soft)" }}>{company?.name || "Sem empresa"}</div>
      <div className="flex items-center justify-between mt-2">
        <span className="font-mono text-sm" style={{ color: "var(--ink)" }}>{currency(deal.value)}</span>
        <span className="rounded-full flex items-center justify-center font-body font-semibold flex-shrink-0" style={{ width: 22, height: 22, background: "var(--paper)", color: "var(--ink-soft)", fontSize: 10 }}>{initials}</span>
      </div>
      {isActive && (
        <div className="flex items-center justify-between mt-2.5 pt-2.5" style={{ borderTop: "1px solid var(--line)" }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => onMove(-1)} disabled={idx === 0} className="p-1 rounded" style={{ opacity: idx === 0 ? 0.3 : 1, color: "var(--ink-soft)" }}><ChevronLeft size={15} /></button>
          {deal.stage !== "ganho" && (
            <button onClick={onLost} className="font-body text-xs" style={{ color: "var(--brick)" }}>marcar perdido</button>
          )}
          <button onClick={() => onMove(1)} disabled={idx === FUNNEL_STAGES.length - 1} className="p-1 rounded" style={{ opacity: idx === FUNNEL_STAGES.length - 1 ? 0.3 : 1, color: "var(--ink-soft)" }}><ChevronRight size={15} /></button>
        </div>
      )}
      {deal.stage === "perdido" && (
        <div className="mt-2.5 pt-2.5" style={{ borderTop: "1px solid var(--line)" }} onClick={(e) => e.stopPropagation()}>
          <button onClick={onReopen} className="font-body text-xs flex items-center gap-1" style={{ color: "var(--ink-soft)" }}><RotateCcw size={12} /> reabrir</button>
        </div>
      )}
    </div>
  );
}

function Pipeline({ deals, companies, contacts, onNew, onEdit, onMove, onLost, onReopen }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl" style={{ color: "var(--ink)" }}>Pipeline</h1>
          <p className="font-body text-sm" style={{ color: "var(--ink-soft)" }}>Acompanhe cada negócio pela trilha</p>
        </div>
        <button onClick={onNew} className="flex items-center gap-1.5 px-3.5 py-2 rounded-full font-body text-sm text-white flex-shrink-0" style={{ background: "var(--ink)" }}>
          <Plus size={15} /> <span className="hidden sm:inline">Novo negócio</span>
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-3">
        {STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.id);
          const total = stageDeals.reduce((s, d) => s + Number(d.value || 0), 0);
          return (
            <div key={stage.id} className="flex-shrink-0" style={{ width: 260 }}>
              <div className="flex items-center gap-2 px-1 pb-2.5">
                <span className="rounded-full flex-shrink-0" style={{ width: 8, height: 8, background: stage.color }} />
                <span className="font-body text-sm font-medium" style={{ color: "var(--ink)" }}>{stage.label}</span>
                <span className="font-mono text-xs ml-auto" style={{ color: "var(--ink-soft)" }}>{stageDeals.length}</span>
              </div>
              <div className="font-mono text-xs mb-2.5 px-1" style={{ color: "var(--ink-soft)" }}>{currency(total)}</div>
              <div className="space-y-2">
                {stageDeals.length === 0 && (
                  <div className="rounded-xl p-3 font-body text-xs" style={{ border: "1px dashed var(--line)", color: "var(--ink-soft)" }}>Vazio</div>
                )}
                {stageDeals.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    company={companies.find((c) => c.id === deal.companyId)}
                    contact={contacts.find((c) => c.id === deal.contactId)}
                    onEdit={() => onEdit(deal)}
                    onMove={(dir) => onMove(deal, dir)}
                    onLost={() => onLost(deal)}
                    onReopen={() => onReopen(deal)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ContactsView({ contacts, companies, onNew, onEdit, onDelete, confirmId, setConfirmId }) {
  const [q, setQ] = useState("");
  const filtered = contacts.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  const companyName = (id) => companies.find((c) => c.id === id)?.name || "—";
  return (
    <div className="space-y-4">
      <ViewHeader title="Contatos" sub="Pessoas com quem você negocia" onNew={onNew} newLabel="Novo contato" />
      <SearchBar value={q} onChange={setQ} placeholder="Buscar contato..." />
      {filtered.length === 0 ? (
        <EmptyState
          title={contacts.length === 0 ? "Nenhum contato ainda" : "Nada encontrado"}
          message={contacts.length === 0 ? "Cadastre a primeira pessoa para começar a organizar seus negócios." : "Tente outro termo de busca."}
          actionLabel={contacts.length === 0 ? "Novo contato" : null}
          onAction={onNew}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((c) => (
            <div key={c.id} className="rounded-xl p-4 flex items-center justify-between gap-3" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
              <div className="min-w-0 cursor-pointer" onClick={() => onEdit(c)}>
                <div className="font-body text-sm font-medium" style={{ color: "var(--ink)" }}>{c.name}</div>
                <div className="font-body text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{c.role || "Sem cargo"} · {companyName(c.companyId)}</div>
                <div className="flex gap-3 mt-1.5">
                  {c.email && <span className="font-body text-xs flex items-center gap-1" style={{ color: "var(--ink-soft)" }}><Mail size={11} />{c.email}</span>}
                  {c.phone && <span className="font-body text-xs flex items-center gap-1" style={{ color: "var(--ink-soft)" }}><Phone size={11} />{c.phone}</span>}
                </div>
              </div>
              <RowActions onEdit={() => onEdit(c)} onDelete={() => onDelete(c.id)} confirming={confirmId === c.id} onConfirm={() => setConfirmId(c.id)} onCancelConfirm={() => setConfirmId(null)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CompaniesView({ companies, contacts, deals, onNew, onEdit, onDelete, confirmId, setConfirmId }) {
  const [q, setQ] = useState("");
  const filtered = companies.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <ViewHeader title="Empresas" sub="Contas que você atende" onNew={onNew} newLabel="Nova empresa" />
      <SearchBar value={q} onChange={setQ} placeholder="Buscar empresa..." />
      {filtered.length === 0 ? (
        <EmptyState
          title={companies.length === 0 ? "Nenhuma empresa ainda" : "Nada encontrado"}
          message={companies.length === 0 ? "Cadastre a primeira empresa para organizar contatos e negócios." : "Tente outro termo de busca."}
          actionLabel={companies.length === 0 ? "Nova empresa" : null}
          onAction={onNew}
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((c) => {
            const nContacts = contacts.filter((p) => p.companyId === c.id).length;
            const companyDeals = deals.filter((d) => d.companyId === c.id);
            const value = companyDeals.filter((d) => d.stage !== "perdido").reduce((s, d) => s + Number(d.value || 0), 0);
            return (
              <div key={c.id} className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 cursor-pointer" onClick={() => onEdit(c)}>
                    <div className="font-body text-sm font-medium" style={{ color: "var(--ink)" }}>{c.name}</div>
                    <div className="font-body text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{c.industry || "Sem setor"}</div>
                  </div>
                  <RowActions onEdit={() => onEdit(c)} onDelete={() => onDelete(c.id)} confirming={confirmId === c.id} onConfirm={() => setConfirmId(c.id)} onCancelConfirm={() => setConfirmId(null)} />
                </div>
                <div className="flex gap-4 mt-3 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
                  <div><div className="font-mono text-sm" style={{ color: "var(--ink)" }}>{nContacts}</div><div className="font-body text-xs" style={{ color: "var(--ink-soft)" }}>contatos</div></div>
                  <div><div className="font-mono text-sm" style={{ color: "var(--ink)" }}>{companyDeals.length}</div><div className="font-body text-xs" style={{ color: "var(--ink-soft)" }}>negócios</div></div>
                  <div><div className="font-mono text-sm" style={{ color: "var(--ink)" }}>{currency(value)}</div><div className="font-body text-xs" style={{ color: "var(--ink-soft)" }}>em pipeline</div></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TasksView({ tasks, deals, onNew, onToggle, onDelete, confirmId, setConfirmId }) {
  const [filter, setFilter] = useState("todas");
  const today = todayISO();
  const filtered = tasks
    .filter((t) => {
      if (filter === "hoje") return !t.completed && t.dueDate === today;
      if (filter === "atrasadas") return !t.completed && t.dueDate < today;
      if (filter === "concluidas") return t.completed;
      return true;
    })
    .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
  const dealTitle = (id) => deals.find((d) => d.id === id)?.title;

  return (
    <div className="space-y-4">
      <ViewHeader title="Tarefas" sub="O que precisa da sua atenção" onNew={onNew} newLabel="Nova tarefa" />
      <div className="flex gap-1.5 overflow-x-auto">
        {[["todas", "Todas"], ["hoje", "Hoje"], ["atrasadas", "Atrasadas"], ["concluidas", "Concluídas"]].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className="px-3 py-1.5 rounded-full font-body text-xs whitespace-nowrap flex-shrink-0"
            style={{ background: filter === id ? "var(--ink)" : "var(--surface)", color: filter === id ? "#fff" : "var(--ink-soft)", border: "1px solid var(--line)" }}
          >
            {label}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="Nada por aqui" message="Nenhuma tarefa nesse filtro." actionLabel={null} />
      ) : (
        <div className="space-y-2">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-xl p-3.5 flex items-center gap-3" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
              <button
                onClick={() => onToggle(t)}
                className="flex-shrink-0 rounded-md flex items-center justify-center"
                style={{ width: 20, height: 20, border: `1.5px solid ${t.completed ? "var(--emerald)" : "var(--line)"}`, background: t.completed ? "var(--emerald)" : "transparent" }}
              >
                {t.completed && <Check size={13} color="#fff" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="font-body text-sm" style={{ color: "var(--ink)", textDecoration: t.completed ? "line-through" : "none", opacity: t.completed ? 0.55 : 1 }}>{t.title}</div>
                {t.relatedDealId && dealTitle(t.relatedDealId) && <div className="font-body text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{dealTitle(t.relatedDealId)}</div>}
              </div>
              <span className="font-mono text-xs flex-shrink-0" style={{ color: !t.completed && t.dueDate < today ? "var(--brick)" : "var(--ink-soft)" }}>{shortDate(t.dueDate)}</span>
              <button onClick={() => onDelete(t.id)} className="flex-shrink-0 p-1" style={{ color: "var(--ink-soft)" }}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TopBar({ view, setView }) {
  return (
    <header className="sticky top-0 z-20" style={{ background: "var(--ink)" }}>
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-0">
        <div className="flex items-center gap-2 pb-3">
          <Milestone size={20} color="#C1811F" strokeWidth={2.25} />
          <span className="font-display text-xl text-white tracking-tight">Trilha</span>
          <span className="font-body text-xs text-white/40 ml-1 hidden sm:inline">CRM de vendas</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = view === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className="flex items-center gap-1.5 px-3 py-2.5 text-sm whitespace-nowrap font-body flex-shrink-0"
                style={{ color: active ? "#fff" : "rgba(255,255,255,0.5)", borderBottom: active ? "2px solid #C1811F" : "2px solid transparent" }}
              >
                <Icon size={15} />
                {n.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

/* ------------------------------------ app ------------------------------------ */

export default function App() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("dashboard");
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [modal, setModal] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    (async () => {
      const hasStorage = typeof window !== "undefined" && window.storage;
      if (!hasStorage) {
        const seed = seedData();
        setCompanies(seed.companies); setContacts(seed.contacts); setDeals(seed.deals); setTasks(seed.tasks);
        setLoading(false);
        return;
      }
      const [c, p, d, t] = await Promise.all([loadEntity("companies"), loadEntity("contacts"), loadEntity("deals"), loadEntity("tasks")]);
      if (c === null && p === null && d === null && t === null) {
        const seed = seedData();
        setCompanies(seed.companies); setContacts(seed.contacts); setDeals(seed.deals); setTasks(seed.tasks);
        await Promise.all([
          saveEntity("companies", seed.companies),
          saveEntity("contacts", seed.contacts),
          saveEntity("deals", seed.deals),
          saveEntity("tasks", seed.tasks),
        ]);
      } else {
        setCompanies(c || []); setContacts(p || []); setDeals(d || []); setTasks(t || []);
      }
      setLoading(false);
    })();
  }, []);

  const persistCompanies = (next) => { setCompanies(next); saveEntity("companies", next); };
  const persistContacts = (next) => { setContacts(next); saveEntity("contacts", next); };
  const persistDeals = (next) => { setDeals(next); saveEntity("deals", next); };
  const persistTasks = (next) => { setTasks(next); saveEntity("tasks", next); };

  const openNew = (type) => setModal({ type, editing: null });
  const openEdit = (type, item) => setModal({ type, editing: item });

  const saveCompany = (data) => {
    if (data.id) persistCompanies(companies.map((c) => (c.id === data.id ? { ...c, ...data } : c)));
    else persistCompanies([...companies, { ...data, id: uid(), createdAt: Date.now() }]);
    setModal(null);
  };
  const deleteCompany = (id) => { persistCompanies(companies.filter((c) => c.id !== id)); setConfirmId(null); };

  const saveContact = (data) => {
    if (data.id) persistContacts(contacts.map((c) => (c.id === data.id ? { ...c, ...data } : c)));
    else persistContacts([...contacts, { ...data, id: uid(), createdAt: Date.now() }]);
    setModal(null);
  };
  const deleteContact = (id) => { persistContacts(contacts.filter((c) => c.id !== id)); setConfirmId(null); };

  const saveDeal = (data) => {
    const closedAt = data.stage === "ganho" || data.stage === "perdido" ? data.closedAt || Date.now() : null;
    const payload = { ...data, closedAt };
    if (data.id) persistDeals(deals.map((d) => (d.id === data.id ? { ...d, ...payload } : d)));
    else persistDeals([...deals, { ...payload, id: uid(), createdAt: Date.now() }]);
    setModal(null);
  };
  const deleteDeal = (id) => { persistDeals(deals.filter((d) => d.id !== id)); setConfirmId(null); };
  const moveDealStage = (deal, direction) => {
    const idx = stageIndex(deal.stage);
    if (idx === -1) return;
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= FUNNEL_STAGES.length) return;
    const newStage = FUNNEL_STAGES[newIdx].id;
    persistDeals(deals.map((d) => (d.id === deal.id ? { ...d, stage: newStage, closedAt: newStage === "ganho" ? Date.now() : null } : d)));
  };
  const markLost = (deal) => persistDeals(deals.map((d) => (d.id === deal.id ? { ...d, stage: "perdido", closedAt: Date.now() } : d)));
  const reopenDeal = (deal) => persistDeals(deals.map((d) => (d.id === deal.id ? { ...d, stage: "lead", closedAt: null } : d)));

  const saveTask = (data) => {
    if (data.id) persistTasks(tasks.map((t) => (t.id === data.id ? { ...t, ...data } : t)));
    else persistTasks([...tasks, { ...data, id: uid(), completed: false, createdAt: Date.now() }]);
    setModal(null);
  };
  const deleteTask = (id) => { persistTasks(tasks.filter((t) => t.id !== id)); setConfirmId(null); };
  const toggleTask = (task) => persistTasks(tasks.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));

  if (loading) return <LoadingScreen />;

  return (
    <div className="min-h-screen pb-16" style={{ background: "var(--paper)" }}>
      <style>{FONT_STYLE}</style>
      <TopBar view={view} setView={setView} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === "dashboard" && <Dashboard deals={deals} tasks={tasks} companies={companies} setView={setView} />}
        {view === "pipeline" && (
          <Pipeline
            deals={deals} companies={companies} contacts={contacts}
            onNew={() => openNew("deal")} onEdit={(d) => openEdit("deal", d)}
            onMove={moveDealStage} onLost={markLost} onReopen={reopenDeal}
          />
        )}
        {view === "contacts" && (
          <ContactsView
            contacts={contacts} companies={companies}
            onNew={() => openNew("contact")} onEdit={(c) => openEdit("contact", c)} onDelete={deleteContact}
            confirmId={confirmId} setConfirmId={setConfirmId}
          />
        )}
        {view === "companies" && (
          <CompaniesView
            companies={companies} contacts={contacts} deals={deals}
            onNew={() => openNew("company")} onEdit={(c) => openEdit("company", c)} onDelete={deleteCompany}
            confirmId={confirmId} setConfirmId={setConfirmId}
          />
        )}
        {view === "tasks" && (
          <TasksView
            tasks={tasks} deals={deals}
            onNew={() => openNew("task")} onToggle={toggleTask} onDelete={deleteTask}
            confirmId={confirmId} setConfirmId={setConfirmId}
          />
        )}
      </main>

      {modal && modal.type === "company" && (
        <Modal title={modal.editing ? "Editar empresa" : "Nova empresa"} onClose={() => setModal(null)}>
          <CompanyForm initial={modal.editing} onSave={saveCompany} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal && modal.type === "contact" && (
        <Modal title={modal.editing ? "Editar contato" : "Novo contato"} onClose={() => setModal(null)}>
          <ContactForm initial={modal.editing} companies={companies} onSave={saveContact} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal && modal.type === "deal" && (
        <Modal title={modal.editing ? "Editar negócio" : "Novo negócio"} onClose={() => setModal(null)}>
          <DealForm initial={modal.editing} companies={companies} contacts={contacts} onSave={saveDeal} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal && modal.type === "task" && (
        <Modal title={modal.editing ? "Editar tarefa" : "Nova tarefa"} onClose={() => setModal(null)}>
          <TaskForm initial={modal.editing} deals={deals} onSave={saveTask} onCancel={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}

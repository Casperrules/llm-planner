import React, { useEffect, useState } from "react";
import InputForm from "./components/InputForm";
import KanbanBoard, { Ticket, Column } from "./components/KanbanBoard";
import TicketModal from "./components/TicketModal";
import Dashboard from "./components/Dashboard";
import { generateTickets } from "./services/llm";

const STORAGE_KEY = "llm-kanban-state-v1";

const defaultColumns: Column[] = [
  { id: "todo", title: "To Do" },
  { id: "inprogress", title: "In Progress" },
  { id: "done", title: "Done" },
];

type PersistShape = {
  tickets: Ticket[];
  columns: Column[];
};

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [columns, setColumns] = useState<Column[]>(defaultColumns);
  const [useMock, setUseMock] = useState<boolean>(() => {
    try {
      return (import.meta.env.VITE_USE_MOCK || "true") === "true";
    } catch (e) {
      return true;
    }
  });

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        // backward compatibility: older versions stored an array of tickets
        if (Array.isArray(parsed)) {
          setTickets(parsed as Ticket[]);
          setColumns(defaultColumns);
        } else if (parsed && typeof parsed === "object") {
          const shape = parsed as PersistShape;
          setTickets(Array.isArray(shape.tickets) ? shape.tickets : []);
          setColumns(
            Array.isArray(shape.columns) && shape.columns.length
              ? shape.columns
              : defaultColumns
          );
        }
      } catch (e) {
        // ignore and fall back to defaults
      }
    }
  }, []);

  useEffect(() => {
    const payload: PersistShape = { tickets, columns };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [tickets, columns]);

  async function handleGenerate(reqText: string) {
    const newTickets = await generateTickets(reqText, useMock);
    // put new tickets into first column with ids
    const firstColId = columns[0]?.id ?? "todo";
    const withIds = newTickets.map((t, i) => ({
      ...t,
      id: `${Date.now()}-${i}`,
      status: firstColId,
    }));
    setTickets((s) => [...withIds, ...s]);
  }

  function updateTicket(updated: Ticket) {
    setTickets((s) => s.map((t) => (t.id === updated.id ? updated : t)));
  }

  function removeTicket(id: string) {
    setTickets((s) => s.filter((t) => t.id !== id));
  }

  function addColumn(title: string) {
    const id =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `col-${Date.now()}`;
    const next = [...columns, { id, title }];
    setColumns(next);
  }

  function reorderColumns(next: Column[]) {
    setColumns(next);
  }

  const [editing, setEditing] = useState<Ticket | null>(null);
  const [view, setView] = useState<"board" | "dashboard">("board");

  function openEditor(t: Ticket) {
    setEditing(t);
  }

  function closeEditor() {
    setEditing(null);
  }

  function handleSave(t: Ticket) {
    updateTicket(t);
  }

  function handleDelete(id: string) {
    removeTicket(id);
  }

  return (
    <div className="app">
      <header>
        <h1>ReqFlow</h1>
        <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button
            onClick={() => setView("board")}
            style={{
              background: "transparent",
              border: 0,
              color: "inherit",
              cursor: "pointer",
            }}
          >
            Board
          </button>
          <button
            onClick={() => setView("dashboard")}
            style={{
              background: "transparent",
              border: 0,
              color: "inherit",
              cursor: "pointer",
            }}
          >
            Dashboard
          </button>
        </nav>
        <div className="header-controls">
          <label>
            <input
              type="checkbox"
              checked={useMock}
              onChange={(e) => setUseMock(e.target.checked)}
            />
            Use mock LLM
          </label>
        </div>
      </header>

      <main>
        <section className="left">
          <InputForm onGenerate={handleGenerate} />
          <div style={{ marginTop: 12 }}>
            <small style={{ color: "#94a3b8" }}>Add column</small>
            <AddColumn onAdd={addColumn} />
          </div>
        </section>
        <section className="right">
          {view === "board" ? (
            <KanbanBoard
              tickets={tickets}
              columns={columns}
              onUpdate={updateTicket}
              onRemove={removeTicket}
              onReorderColumns={reorderColumns}
              onEdit={openEditor}
            />
          ) : (
            <Dashboard />
          )}
        </section>
      </main>
      <TicketModal
        ticket={editing}
        columns={columns}
        onClose={closeEditor}
        onSave={handleSave}
      />
    </div>
  );
}

function AddColumn({ onAdd }: { onAdd: (title: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ marginTop: 8 }}>
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="Column title"
        style={{
          width: "200px",
          padding: 6,
          borderRadius: 6,
          border: "1px solid #1b2836",
          background: "transparent",
          color: "inherit",
        }}
      />
      <button
        onClick={() => {
          if (val.trim()) {
            onAdd(val.trim());
            setVal("");
          }
        }}
        style={{
          marginLeft: 8,
          padding: "6px 10px",
          borderRadius: 6,
          border: 0,
          background: "#6ee7b7",
          color: "#052022",
          cursor: "pointer",
        }}
      >
        Add
      </button>
    </div>
  );
}

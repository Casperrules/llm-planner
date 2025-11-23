import React from "react";

export type Ticket = {
  id: string;
  title: string;
  description?: string;
  estimateHours?: number;
  acceptance?: string;
  // status stores the column id the ticket belongs to
  status: string;
  longDescription?: string;
  comments?: { id: string; text: string; createdAt: string }[];
};

export type Column = { id: string; title: string };

type Props = {
  tickets: Ticket[];
  columns: Column[];
  onUpdate: (t: Ticket) => void;
  onRemove: (id: string) => void;
  onReorderColumns: (cols: Column[]) => void;
  onEdit?: (t: Ticket) => void;
};

function ColumnView({
  col,
  children,
  onDrop,
  onColDragStart,
}: {
  col: Column;
  children?: React.ReactNode;
  onDrop: (ev: React.DragEvent) => void;
  onColDragStart: (ev: React.DragEvent, id: string) => void;
}) {
  return (
    <div
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      <h3 draggable onDragStart={(e) => onColDragStart(e, col.id)}>
        {col.title}
      </h3>
      {children}
    </div>
  );
}

export default function KanbanBoard({
  tickets,
  columns,
  onUpdate,
  onRemove,
  onReorderColumns,
  onEdit,
}: Props) {
  function handleTicketDragStart(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("text/plain", `ticket:${id}`);
  }

  function handleColumnDragStart(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("text/plain", `col:${id}`);
  }

  function handleDropOnColumn(ev: React.DragEvent, columnId: string) {
    const raw = ev.dataTransfer.getData("text/plain");
    if (!raw) return;
    if (raw.startsWith("ticket:")) {
      const id = raw.replace("ticket:", "");
      const t = tickets.find((x) => x.id === id);
      if (!t) return;
      onUpdate({ ...t, status: columnId });
      return;
    }
    if (raw.startsWith("col:")) {
      const draggedColId = raw.replace("col:", "");
      if (draggedColId === columnId) return;
      const srcIndex = columns.findIndex((c) => c.id === draggedColId);
      const destIndex = columns.findIndex((c) => c.id === columnId);
      if (srcIndex === -1 || destIndex === -1) return;
      const newCols = [...columns];
      const [moved] = newCols.splice(srcIndex, 1);
      newCols.splice(destIndex, 0, moved);
      onReorderColumns(newCols);
      return;
    }
  }

  function renderCard(t: Ticket) {
    return (
      <div
        key={t.id}
        className="card"
        draggable
        onDragStart={(e) => handleTicketDragStart(e, t.id)}
      >
        <strong
          className="card-title"
          onClick={() => onEdit && onEdit(t)}
          style={{ cursor: onEdit ? "pointer" : "default" }}
        >
          {t.title}
        </strong>
        <div className="meta">{t.description}</div>
        <div className="meta">
          Estimate:{" "}
          <input
            type="number"
            value={t.estimateHours ?? 0}
            onChange={(e) =>
              onUpdate({ ...t, estimateHours: Number(e.target.value || 0) })
            }
            style={{ width: 64, marginLeft: 8 }}
          />
        </div>
        <div className="meta">{t.acceptance}</div>
        <div style={{ marginTop: 6 }}>
          <button onClick={() => onEdit && onEdit(t)}>Edit</button>
          <button onClick={() => onRemove(t.id)} style={{ marginLeft: 8 }}>
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="kanban">
      {columns.map((col) => {
        const colTickets = tickets.filter((t) => t.status === col.id);
        return (
          <ColumnView
            key={col.id}
            col={col}
            onDrop={(e) => handleDropOnColumn(e, col.id)}
            onColDragStart={handleColumnDragStart}
          >
            {colTickets.map(renderCard)}
          </ColumnView>
        );
      })}
    </div>
  );
}

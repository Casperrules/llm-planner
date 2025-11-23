import React, { useEffect, useState } from "react";
import type { Ticket, Column } from "./KanbanBoard";

type Props = {
  ticket: Ticket | null;
  columns: Column[];
  onClose: () => void;
  onSave: (t: Ticket) => void;
};

export default function TicketModal({
  ticket,
  columns,
  onClose,
  onSave,
}: Props) {
  const [local, setLocal] = useState<Ticket | null>(ticket);
  const [newComment, setNewComment] = useState("");

  useEffect(() => setLocal(ticket), [ticket]);

  if (!local) return null;

  function change<K extends keyof Ticket>(k: K, v: Ticket[K]) {
    setLocal({ ...local, [k]: v } as Ticket);
  }

  function addComment() {
    if (!newComment.trim() || !local) return;
    const c = {
      id: `${Date.now()}`,
      text: newComment.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = {
      ...local,
      comments: [...(local.comments || []), c],
    } as Ticket;
    setLocal(next);
    setNewComment("");
  }

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2>Edit Ticket</h2>
        <label>Title</label>
        <input
          value={local.title}
          onChange={(e) => change("title", e.target.value)}
        />

        <label>Description</label>
        <textarea
          value={local.description || ""}
          onChange={(e) => change("description", e.target.value)}
        />

        <label>Long description</label>
        <textarea
          value={local.longDescription || ""}
          onChange={(e) => change("longDescription", e.target.value)}
        />

        <label>Estimate (hours)</label>
        <input
          type="number"
          value={local.estimateHours ?? 1}
          onChange={(e) => change("estimateHours", Number(e.target.value || 0))}
        />

        <label>Acceptance</label>
        <textarea
          value={local.acceptance || ""}
          onChange={(e) => change("acceptance", e.target.value)}
        />

        <label>Column</label>
        <select
          value={local.status}
          onChange={(e) => change("status", e.target.value)}
        >
          {columns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <label style={{ marginTop: 12 }}>Comments</label>
        <div className="comments-list">
          {(local.comments || []).map((c) => (
            <div key={c.id} className="comment">
              <div className="comment-meta">
                {new Date(c.createdAt).toLocaleString()}
              </div>
              <div className="comment-text">{c.text}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add comment"
          />
          <button onClick={addComment} className="btn-primary">
            Add
          </button>
        </div>

        <div className="modal-actions">
          <button
            className="btn-primary"
            onClick={() => {
              onSave(local);
              onClose();
            }}
          >
            Save
          </button>
          <button onClick={onClose}>Cancel</button>
          {/* Delete removed by request */}
        </div>
      </div>
    </div>
  );
}

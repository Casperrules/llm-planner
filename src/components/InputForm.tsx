import React, { useState } from "react";

type Props = {
  onGenerate: (text: string) => void;
};

export default function InputForm({ onGenerate }: Props) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      await onGenerate(text.trim());
      setText("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form">
      <h2>Business requirement</h2>
      <form onSubmit={submit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe the feature, goals, and constraints"
        />
        <div>
          <button type="submit" disabled={loading}>
            {loading ? "Generating..." : "Generate tickets"}
          </button>
        </div>
      </form>
    </div>
  );
}

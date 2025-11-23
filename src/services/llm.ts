type RawTicket = {
  title: string;
  description?: string;
  estimateHours?: number;
  acceptance?: string;
};

export async function generateTickets(
  requirement: string,
  useMock = true
): Promise<RawTicket[]> {
  // If mock mode is enabled or env indicates so, return a deterministic mock after a short delay.
  const envMock = (import.meta.env.VITE_USE_MOCK || "true") === "true";
  if (useMock || envMock || !import.meta.env.VITE_GEMINI_API_KEY) {
    await new Promise((r) => setTimeout(r, 700));
    return mockBreakdown(requirement);
  }

  // Otherwise attempt a fetch to the provided URL. This is frontend-only; keys are exposed.
  const url = import.meta.env.VITE_GEMINI_API_URL;
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!url || !key) {
    return mockBreakdown(requirement);
  }

  const prompt = `Break the following business requirement into a list of Jira-style tickets. For each ticket return title, a short description, an estimated time in hours (integer), and acceptance criteria in JSON array format. Return ONLY JSON array of objects. Requirement:\n${requirement}`;

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ prompt }),
  });

  if (!resp.ok) {
    console.error("LLM request failed", resp.status, await resp.text());
    return mockBreakdown(requirement);
  }

  const text = await resp.text();

  try {
    // Some LLM endpoints return plain JSON; try parse.
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(normalize);
  } catch (e) {
    // fallback: try to extract JSON from text
    const m = text.match(/(\[\s*\{[\s\S]*\}\s*\])/);
    if (m) {
      try {
        const parsed = JSON.parse(m[1]);
        if (Array.isArray(parsed)) return parsed.map(normalize);
      } catch (ee) {
        console.error("Failed to parse extracted JSON", ee);
      }
    }
  }

  return mockBreakdown(requirement);
}

function normalize(input: any): RawTicket {
  return {
    title: String(input.title || input.name || "Untitled"),
    description: input.description || input.desc || "",
    estimateHours: Number(input.estimateHours || input.estimate || 2) || 2,
    acceptance:
      input.acceptance ||
      (input.acceptanceCriteria ? String(input.acceptanceCriteria) : ""),
  };
}

function mockBreakdown(requirement: string): RawTicket[] {
  // Very simple heuristic mock
  const base = [
    {
      title: "Design acceptance criteria and API contract",
      description: `Clarify requirements and define acceptance criteria for: ${short(
        requirement
      )}`,
      estimateHours: 2,
      acceptance: "Clear acceptance criteria documented.",
    },
    {
      title: "Implement frontend UI for input and display",
      description:
        "Create form to accept requirement and display tickets in Kanban board",
      estimateHours: 4,
      acceptance: "UI implemented and responsive.",
    },
    {
      title: "Integrate LLM call and parse response",
      description: "Call LLM, parse JSON into ticket objects with estimates",
      estimateHours: 3,
      acceptance: "LLM responses converted to tickets reliably.",
    },
    {
      title: "QA and polish",
      description: "Test flows and fix UX issues",
      estimateHours: 2,
      acceptance: "Manual test passed.",
    },
  ];
  return base;
}

function short(s: string) {
  return s.length > 80 ? s.slice(0, 77) + "..." : s;
}

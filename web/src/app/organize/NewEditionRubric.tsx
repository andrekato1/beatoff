"use client";

import { useState } from "react";

type DraftCriterion = { id: number; name: string; description: string; weight: string };

const INITIAL: DraftCriterion[] = [
  { id: 1, name: "Originality", description: "", weight: "1" },
  { id: 2, name: "Execution", description: "", weight: "1" },
  { id: 3, name: "Use of the theme", description: "", weight: "1" },
];

/** Editable list of initial rubric criteria (name, description, weight) inside the New edition form. */
export function NewEditionRubric() {
  const [rows, setRows] = useState<DraftCriterion[]>(INITIAL);
  const [nextId, setNextId] = useState(4);

  const update = (id: number, patch: Partial<Omit<DraftCriterion, "id">>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const add = () => {
    setRows((prev) => [...prev, { id: nextId, name: "", description: "", weight: "1" }]);
    setNextId((n) => n + 1);
  };

  const remove = (id: number) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <fieldset className="fieldset">
      <legend>Rubric criteria</legend>
      <input type="hidden" name="customRubric" value="1" />
      <p className="hint muted small" style={{ marginTop: 0, marginBottom: 12 }}>
        Customize, remove, or add categories and their positive weight multipliers (default 1). Ignored for past
        editions.
      </p>
      {rows.length === 0 ? (
        <p className="muted small" style={{ margin: "0 0 12px" }}>
          No criteria configured. You can add them now or later before voting opens.
        </p>
      ) : (
        <div className="stack" style={{ marginBottom: 14 }}>
          {rows.map((r, i) => (
            <div key={r.id} className="row" style={{ alignItems: "end" }}>
              <div className="field" style={{ flex: "1 1 160px" }}>
                <label htmlFor={`cn-${r.id}`}>Category {i + 1}</label>
                <input
                  className="input"
                  id={`cn-${r.id}`}
                  name="criterionName"
                  value={r.name}
                  onChange={(e) => update(r.id, { name: e.target.value })}
                  placeholder="e.g. Production"
                  required
                />
              </div>
              <div className="field" style={{ flex: "2 1 200px" }}>
                <label htmlFor={`cd-${r.id}`}>Description</label>
                <input
                  className="input"
                  id={`cd-${r.id}`}
                  name="criterionDescription"
                  value={r.description}
                  onChange={(e) => update(r.id, { description: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div className="field" style={{ flex: "0 0 88px" }}>
                <label htmlFor={`cw-${r.id}`}>Weight</label>
                <input
                  className="input"
                  id={`cw-${r.id}`}
                  name="criterionWeight"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="100"
                  value={r.weight}
                  onChange={(e) => update(r.id, { weight: e.target.value })}
                  required
                />
              </div>
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={() => remove(r.id)}
                aria-label={`Remove criterion ${i + 1}`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <button type="button" className="btn btn-small" onClick={add}>
        Add criterion
      </button>
    </fieldset>
  );
}

import { useState } from "react";

const CHOICE_TYPES = new Set(["select", "radio", "checkbox"]);

const FieldEditor = ({ selectedField, onUpdateField }) => {
  const [newOption, setNewOption] = useState("");

  if (!selectedField) {
    return (
      <aside className="w-72 shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Field Properties
        </h2>
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Click any field in the canvas to edit its properties.
        </p>
      </aside>
    );
  }

  const options = selectedField.options ?? [];
  const isChoiceField = CHOICE_TYPES.has(selectedField.type);

  const handleAddOption = () => {
    const trimmed = newOption.trim();
    if (!trimmed) return;
    onUpdateField(selectedField.id, { options: [...options, trimmed] });
    setNewOption("");
  };

  const handleRemoveOption = (indexToRemove) => {
    onUpdateField(selectedField.id, {
      options: options.filter((_, idx) => idx !== indexToRemove),
    });
  };

  return (
    <aside className="w-72 shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Field Properties
        </h2>
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
          {selectedField.type}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Label
          </label>
          <input
            type="text"
            value={selectedField.label}
            onChange={(e) =>
              onUpdateField(selectedField.id, { label: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {!isChoiceField && selectedField.type !== "date" && (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Placeholder
            </label>
            <input
              type="text"
              value={selectedField.placeholder ?? ""}
              onChange={(e) =>
                onUpdateField(selectedField.id, { placeholder: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(selectedField.required)}
            onChange={(e) =>
              onUpdateField(selectedField.id, { required: e.target.checked })
            }
          />
          Required
        </label>

        {isChoiceField && (
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <span className="block text-xs font-medium text-slate-700">
              Options
            </span>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder="Add choice..."
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={handleAddOption}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white"
              >
                Add
              </button>
            </div>
            <ul className="space-y-1">
              {options.map((opt, idx) => (
                <li
                  key={`${selectedField.id}-${idx}`}
                  className="flex items-center justify-between rounded bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                >
                  <span>{opt}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(idx)}
                    className="text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
};

export default FieldEditor;
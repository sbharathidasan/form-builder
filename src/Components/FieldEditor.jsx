const FieldEditor = ({ selectedField, onUpdateField }) => {
  if (!selectedField) {
    return (
      <aside className="w-72 shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Field Properties
        </h2>
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Click any field in the canvas to edit its label.
        </p>
      </aside>
    );
  }

  const handleLabelChange = (e) => {
    onUpdateField(selectedField.id, { label: e.target.value });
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
          <label
            htmlFor="field-label-input"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Label
          </label>
          <input
            id="field-label-input"
            type="text"
            value={selectedField.label}
            onChange={handleLabelChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </div>
    </aside>
  );
};

export default FieldEditor;
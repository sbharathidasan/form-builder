function FormCanvas({
  fields,
  selectedFieldId,
  onSelectField,
  onDeleteField,
}) {
  return (
    <main className="flex-1 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-lg font-semibold text-slate-800">Added Fields</h2>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {fields.length} {fields.length === 1 ? "field" : "fields"}
        </span>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
          No fields added yet. Click any field on the left to start building.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {fields.map((field, index) => {
            const isSelected = field.id === selectedFieldId;

            return (
              <li
                key={field.id}
                onClick={() => onSelectField(field.id)}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-sm transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/70 text-slate-900 ring-2 ring-indigo-200"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div>
                  <span className="mr-2 font-mono text-xs text-slate-400">
                    #{index + 1}
                  </span>
                  <span className="font-medium text-slate-800">
                    {field.label}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-slate-200/80 px-2.5 py-0.5 font-mono text-xs text-slate-700">
                    {field.type}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteField(field.id);
                    }}
                    className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default FormCanvas;
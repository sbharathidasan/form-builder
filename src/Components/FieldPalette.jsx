const FIELD_TYPES = [
  { type: "text", label: "Text Input" },
  { type: "email", label: "Email Input" },
  { type: "number", label: "Number Input" },
  { type: "textarea", label: "Text Area" },
  { type: "select", label: "Dropdown" },
  { type: "radio", label: "Radio Button" },
  { type: "checkbox", label: "Checkbox" },
  { type: "date", label: "Date Picker" },
];

function FieldPalette({ onAddField }) {
  return (
    <aside className="w-64 shrink-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Add Fields
      </h2>
      <div className="flex flex-col gap-2">
        {FIELD_TYPES.map((field) => (
          <button
            key={field.type}
            type="button"
            onClick={() => onAddField(field.type)}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[0.99]"
          >
            <span>{field.label}</span>
            <span className="text-base leading-none text-indigo-600">+</span>
          </button>
        ))}
      </div>
    </aside>
  );
}

export default FieldPalette;
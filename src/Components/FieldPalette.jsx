const FIELD_TYPES = [
  { type: "text", label: "Short Answer" },
  { type: "textarea", label: "Paragraph" },
  { type: "number", label: "Number" },
  { type: "email", label: "Email" },
  { type: "url", label: "URL" },
  { type: "select", label: "Dropdown" },
  { type: "radio", label: "Multiple Choice" },
  { type: "checkbox", label: "Checkboxes" },
  { type: "date", label: "Date" },
];
function FieldPalette({ onAddField }) {
    return (
    <aside className="bg-white border border-gray-300 rounded-lg p-4 mb-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
        Add Field
      </p>
      <div className="flex flex-wrap gap-2">
        {FIELD_TYPES.map((item) => (
          <button
            key={item.type}
            type="button"
            onClick={() => onAddField(item.type)}
            className="px-3 py-1.5 text-sm font-medium text-gray-800 bg-gray-100 hover:bg-purple-50 hover:text-purple-700 border border-gray-200 hover:border-purple-300 rounded-md transition cursor-pointer"
          >
            + {item.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
export default FieldPalette;
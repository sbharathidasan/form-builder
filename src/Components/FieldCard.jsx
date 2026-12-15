function FieldCard({ field, onUpdateField }) {
  return (
    <article className="bg-white border border-gray-300 rounded-lg p-5 mb-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <input
          type="text"
          value={field.label}
          placeholder="Question"
          onChange={(e) => onUpdateField(field.id, { label: e.target.value })}
          className="flex-1 text-base font-medium text-gray-900 border-b border-gray-200 focus:border-purple-700 focus:outline-none py-1 bg-transparent"
        />
        <span className="text-xs font-medium uppercase px-2.5 py-1 rounded bg-purple-50 text-purple-700">
          {field.type}
        </span>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={Boolean(field.validation?.required)}
          onChange={(e) =>
            onUpdateField(field.id, {
              validation: { ...field.validation, required: e.target.checked },
            })
          }
          className="rounded border-gray-300 text-purple-700 focus:ring-purple-700"
        />
        Required
      </label>
    </article>
  );
}

export default FieldCard;
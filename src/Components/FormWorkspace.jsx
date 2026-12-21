import { useReducer, useState } from "react";
import FieldPalette from "./FieldPalette";
import FormCanvas from "./FormCanvas";
import FieldEditor from "./FieldEditor";
import FormToolbar from "./FormToolbar";

const CHOICE_TYPES = new Set(["select", "radio", "checkbox"]);

const fieldsReducer = (state, action) => {
  switch (action.type) {
    case "ADD_FIELD": {
      const { type } = action.payload;
      const newField = {
        id: crypto.randomUUID(),
        type,
        label: `New ${type} field`,
        placeholder: "",
        required: false,
        options:  [],
      };
      return [...state, newField];
    }

    case "UPDATE_FIELD":
      return state.map((field) =>
        field.id === action.payload.id
          ? { ...field, ...action.payload.updates }
          : field
      );
    case "IMPORT_FORM":
      return Array.isArray(action.payload?.fields) ? action.payload.fields : state;

    case "DELETE_FIELD":
      return state.filter((field) => field.id !== action.payload.id);
    

    default:
      return state;
  }
};

const FormWorkspace = () => {
  const [fields, dispatch] = useReducer(fieldsReducer, []);
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [mode, setMode] = useState("build"); 
  const [values, setValues] = useState({});
  const [submittedData, setSubmittedData] = useState(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const selectedField =
    fields.find((field) => field.id === selectedFieldId) ?? null;

  const handleAddField = (type) => {
    dispatch({ type: "ADD_FIELD", payload: { type } });
  };

  const handleUpdateField = (id, updates) => {
    dispatch({ type: "UPDATE_FIELD", payload: { id, updates } });
  };

  const handleSelectField = (id) => {
    setSelectedFieldId(id);
  };

  const handleDeleteField = (id) => {
    dispatch({ type: "DELETE_FIELD", payload: { id } });
    setSelectedFieldId((prev) => (prev === id ? null : prev));
  };

  const handleValueChange = (id, value) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  };


  const handleFormSubmit = (e) => {
    e.preventDefault();
    const payload = fields.map((field) => ({
      id: field.id,
      label: field.label,
      type: field.type,
      value: values[field.id] ?? (field.type === "checkbox" ? [] : ""),
    }));
    setSubmittedData(payload);
  };
  const handleImportSchema = (parsed) => {
    setFormTitle(typeof parsed.title === "string" ? parsed.title : "");
    setFormDescription(
      typeof parsed.description === "string" ? parsed.description : ""
    );
    dispatch({ type: "IMPORT_FORM", payload: parsed });
    setSelectedFieldId(Array.isArray(parsed.fields) ? parsed.fields[0]?.id ?? null : null);
    setValues(parsed.values && typeof parsed.values === "object" && !Array.isArray(parsed.values)
    ? parsed.values
    : {});
    setSubmittedData(null); 
  };

  return (
    
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto mb-4 flex max-w-6xl items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800">Form Builder</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("build")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              mode === "build"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 border border-slate-300"
            }`}
          >
            Build
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmittedData(null);
              setMode("preview");
            }}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              mode === "preview"
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-700 border border-slate-300"
            }`}
          >
            Live Form Preview
          </button>
        </div>
      </div>
      <div className="mx-auto mb-4 flex max-w-6xl ">
        <FormToolbar
          formSchema={{
            title: formTitle,
            description: formDescription,
            fields,
            values,
          }}
          setMode={setMode}
          onImportSchema={handleImportSchema}
        />
        </div>
        <div className="mx-auto mb-4 grid max-w-6xl gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          <input
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="Form heading / title"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={formDescription}
            onChange={(e) => setFormDescription(e.target.value)}
            placeholder="Form description"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-start">
        <FieldPalette onAddField={handleAddField} />

        {mode === "build" ? (
          <FormCanvas
            fields={fields}
            selectedFieldId={selectedFieldId}
            onDeleteField={handleDeleteField}
            onSelectField={handleSelectField}
          />
        ) : (
          <form
            onSubmit={handleFormSubmit}
            className="flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Live Form
              </h2>

              {formTitle && (
                <h3 className="text-xl font-semibold text-slate-900">{formTitle}</h3>
              )}

              {formDescription && (
                <p className="text-sm text-slate-600">{formDescription}</p>
              )}
            {fields.length === 0 && (
              <p className="text-sm text-slate-500">Add fields on the left first.</p>
            )}

            {fields.map((field) => {
              const val = values[field.id];
              return (
                <div key={field.id} className="space-y-1">
                  <label className="block text-sm font-medium text-slate-800">
                    {field.label}
                    {field.required && <span className="ml-1 text-rose-600">*</span>}
                  </label>

                  {field.type === "textarea" && (
                    <textarea
                      required={field.required}
                      placeholder={field.placeholder}
                      value={val ?? ""}
                      onChange={(e) => handleValueChange(field.id, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  )}

                  {field.type === "select" && (
                    <select
                      required={field.required}
                      value={val ?? ""}
                      onChange={(e) => handleValueChange(field.id, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="">Select an option</option>
                      {(field.options ?? []).map((opt, idx) => (
                        <option key={`${field.id}-opt-${idx}`} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === "radio" && (
                    <div className="space-y-1.5">
                      {(field.options ?? []).map((opt, idx) => (
                        <label
                          key={`${field.id}-rad-${idx}`}
                          className="flex items-center gap-2 text-sm text-slate-700"
                        >
                          <input
                            type="radio"
                            name={field.id}
                            required={field.required}
                            checked={val === opt}
                            onChange={() => handleValueChange(field.id, opt)}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === "checkbox" && (
                    <div className="space-y-1.5">
                      {(field.options ?? []).map((opt, idx) => {
                        const selectedList = Array.isArray(val) ? val : [];
                        const checked = selectedList.includes(opt);
                        return (
                          <label
                            key={`${field.id}-chk-${idx}`}
                            className="flex items-center gap-2 text-sm text-slate-700"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                const next = checked
                                  ? selectedList.filter((item) => item !== opt)
                                  : [...selectedList, opt];
                                handleValueChange(field.id, next);
                              }}
                            />
                            {opt}
                          </label>
                        );
                      })}
                    </div>
                  )}

                   {!["textarea", "select", "radio", "checkbox"].includes(field.type) && (
                  <input
                        type={
                          field.type === "email"
                            ? "email"
                          : field.type === "number"
                            ? "number"
                            : field.type === "date"
                              ? "date"
                              : "text"
                      }
                      required={field.required}
                      placeholder={field.placeholder}
                      value={val ?? ""}
                        onChange={(e) => handleValueChange(field.id, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  )}
                 </div> 
              );
            })}

            {fields.length > 0 && (
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Submit Form
              </button>
            )}

            {submittedData && (
              <pre className="rounded-lg bg-slate-900 p-3 text-xs text-emerald-300 overflow-x-auto">
                {JSON.stringify(submittedData, null, 2)}
              </pre>
            )}
          </form>
        )}

        <FieldEditor
          selectedField={selectedField}
          onUpdateField={handleUpdateField}
        />
      </div>
    </div>
  );
};

export default FormWorkspace;
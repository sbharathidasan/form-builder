import { useEffect, useReducer, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import FieldPalette from "./FieldPalette";
import FormCanvas from "./FormCanvas";
import FieldEditor from "./FieldEditor";
import FormToolbar from "./FormToolbar";
import {
  createForm,
  createSubmission,
  getDraftsByOwner,
  publishForm,
  updateForm,
} from "../api/db";
import { useAuth } from "../context/AuthContext";

const fieldsReducer = (state, action) => {
  switch (action.type) {
    case "ADD_FIELD": {
      const { type } = action.payload;
      const isChoice = type === "select" || type === "radio" || type === "checkbox";
      const newField = {
        id: crypto.randomUUID(),
        type,
        label: `New ${type} field`,
        placeholder: "",
        required: false,
        options: isChoice ? ["Option 1"] : [],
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
  const [activeForm, setActiveForm] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const selectedField =
    fields.find((field) => field.id === selectedFieldId) ?? null;

  const handleImportSchema = (parsed) => {
    if (!parsed || typeof parsed !== "object") return;
    setFormTitle(typeof parsed.title === "string" ? parsed.title : "");
    setFormDescription(
      typeof parsed.description === "string" ? parsed.description : ""
    );
    dispatch({ type: "IMPORT_FORM", payload: parsed });
    setSelectedFieldId(
      Array.isArray(parsed.fields) ? parsed.fields[0]?.id ?? null : null
    );
    setValues(
      parsed.values && typeof parsed.values === "object" && !Array.isArray(parsed.values)
        ? parsed.values
        : {}
    );
    setSubmittedData(null);
  };

  const refreshDrafts = async () => {
    if (!user?.id) return;
    try {
      const data = await getDraftsByOwner(user.id);
      setDrafts(data);
    } catch (err) {
      console.error("Failed to load drafts:", err);
    }
  };

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    getDraftsByOwner(user.id)
      .then((data) => {
        if (active) setDrafts(data);
      })
      .catch((err) => {
        if (active) console.error("Failed to load drafts:", err);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const sourceForm = location.state?.sourceForm;
    if (!sourceForm) return;
    setActiveForm(sourceForm);
    handleImportSchema({
      ...sourceForm,
      fields: Array.isArray(sourceForm.snapshotFields) && sourceForm.snapshotFields.length
        ? sourceForm.snapshotFields
        : sourceForm.fields || [],
    });
    setMode("build");
    setStatusMsg(`Loaded published form: ${sourceForm.title || "Untitled Form"}`);
  }, [location.state?.sourceForm]);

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
    setValues((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleValueChange = (id, value) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  };

  const buildSchemaPatch = () => ({
    title: formTitle.trim() || "Untitled Form",
    description: formDescription.trim(),
    fields,
  });

  const hasUnsavedChanges = () => {
    if (!activeForm?.id) return true;
    const baselineFields =
      activeForm.status === "published" && Array.isArray(activeForm.snapshotFields)
        ? activeForm.snapshotFields
        : activeForm.fields || [];

    const current = JSON.stringify(buildSchemaPatch());
    const saved = JSON.stringify({
      title: (activeForm.title || "").trim() || "Untitled Form",
      description: (activeForm.description || "").trim(),
      fields: baselineFields,
    });
    return current !== saved;
  };

  const saveDraftInternal = async () => {
    if (!user?.id) {
      throw new Error("Sign in to save a form");
    }

    const schemaPatch = buildSchemaPatch();

    if (!activeForm?.id) {
      const created = await createForm({
        ownerId: user.id,
        ...schemaPatch,
      });
      if (!created?.id) {
        throw new Error("createForm did not return an id");
      }
      setActiveForm(created);
      return created;
    }

    if (activeForm.status === "published") {
      const createdDraft = await createForm({
        ownerId: user.id,
        sourceFormId: activeForm.id,
        ...schemaPatch,
      });
      setActiveForm(createdDraft);
      return createdDraft;
    }

    if (!hasUnsavedChanges()) {
      return { ...activeForm, _skipped: true };
    }

    const updated = await updateForm(activeForm.id, schemaPatch);
    setActiveForm(updated);
    return updated;
  };

  const handleSaveDraft = async () => {
    if (saving) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const result = await saveDraftInternal();
      if (result?._skipped) {
        setStatusMsg("No changes to save");
      } else {
        await refreshDrafts();
        setStatusMsg("Draft saved");
      }
    } catch (err) {
      setStatusMsg(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (saving) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const saved = await saveDraftInternal();
      const { _skipped, ...formToPublish } = saved;
      const published = await publishForm({
        ...formToPublish,
        ...buildSchemaPatch(),
      });
      setActiveForm(null);
      await refreshDrafts();
      setStatusMsg(`Published v${published.version}`);
      navigate("/published");
    } catch (err) {
      setStatusMsg(err.message || "Publish failed");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDraft = (draft) => {
    setActiveForm(draft);
    handleImportSchema(draft);
    setMode("build");
    setStatusMsg(`Loaded draft: ${draft.title || "Untitled Form"}`);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = fields.map((field) => ({
      id: field.id,
      label: field.label,
      type: field.type,
      value: values[field.id] ?? (field.type === "checkbox" ? [] : ""),
    }));
    setSubmittedData(payload);

    if (activeForm?.id && activeForm?.ownerId) {
      const answers = {};
      fields.forEach((field) => {
        answers[field.id] = values[field.id] ?? (field.type === "checkbox" ? [] : "");
      });
      await createSubmission({
        form: activeForm,
        answers,
        respondent: { name: user?.name || "", email: user?.email || "" },
        submittedByUserId: user?.id || null,
      }).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto mb-4 flex max-w-6xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-slate-800">Form Builder</h1>
          {activeForm && (
            <span className="rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
              {activeForm.status} · v{activeForm.version || 1}
            </span>
          )}
          {statusMsg && (
            <span className="text-xs text-slate-600">{statusMsg}</span>
          )}
        </div>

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

      <div className="mx-auto mb-4 flex max-w-6xl items-center justify-between gap-4">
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

        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Publish
          </button>
        </div>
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
                            required={field.required && idx === 0}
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
          key={selectedField?.id ?? "empty"}
          selectedField={selectedField}
          onUpdateField={handleUpdateField}
        />
      </div>

      <section className="mx-auto mt-6 max-w-6xl rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Saved Drafts ({drafts.length})
          </h2>
          <button
            type="button"
            onClick={refreshDrafts}
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Refresh
          </button>
        </div>

        {drafts.length === 0 ? (
          <p className="text-sm text-slate-500">No drafts saved yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-800">
                    {draft.title || "Untitled Form"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {draft.fields?.length ?? 0} fields
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenDraft(draft)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Open Draft
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default FormWorkspace;
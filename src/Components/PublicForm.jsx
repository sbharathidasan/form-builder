import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createSubmission, getPublicFormById } from "../api/db";
import { useAuth } from "../context/AuthContext";

const PublicForm = () => {
  const { formId } = useParams();
  const { user } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState({});
  const [respondent, setRespondent] = useState({ name: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getPublicFormById(formId)
      .then((data) => {
        if (active) setForm(data);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Form not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [formId]);

  const handleChange = (id, value) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const fields = Array.isArray(form.snapshotFields) && form.snapshotFields.length
        ? form.snapshotFields
        : form.fields || [];

      const answers = {};
      fields.forEach((field) => {
        answers[field.id] = values[field.id] ?? (field.type === "checkbox" ? [] : "");
      });

      await createSubmission({
        form,
        answers,
        respondent,
        submittedByUserId: user?.id || null,
      });

      setSubmitted(true);
    } catch (err) {
      setError(err?.message || "Failed to submit form.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-600">
        Loading form...
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          {error || "This form is unavailable or not published."}
        </div>
      </div>
    );
  }

  const fields =
    Array.isArray(form.snapshotFields) && form.snapshotFields.length
      ? form.snapshotFields
      : form.fields || [];

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {form.title || "Untitled Form"}
          </h1>
          {form.description && (
            <p className="mt-1 text-sm text-slate-600">{form.description}</p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={respondent.name}
            onChange={(e) =>
              setRespondent((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Your name (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            value={respondent.email}
            onChange={(e) =>
              setRespondent((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="Your email (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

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
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              )}

              {field.type === "select" && (
                <select
                  required={field.required}
                  value={val ?? ""}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                        onChange={() => handleChange(field.id, opt)}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}

              {field.type === "checkbox" && (
                <div className="space-y-1.5">
                  {(field.options ?? []).map((opt, idx) => {
                    const list = Array.isArray(val) ? val : [];
                    const checked = list.includes(opt);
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
                              ? list.filter((item) => item !== opt)
                              : [...list, opt];
                            handleChange(field.id, next);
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
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              )}
            </div>
          );
        })}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {submitted ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Response submitted.
          </p>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Form"}
          </button>
        )}
      </form>
    </div>
  );
};

export default PublicForm;
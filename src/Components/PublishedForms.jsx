import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getPublishedFormsByOwner,
  listSubmissionsByForm,
} from "../api/db";
import { useAuth } from "../context/AuthContext";

const PublishedForms = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [forms, setForms] = useState([]);
  const [copiedId, setCopiedId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const loadForms = async () => {
    if (!user?.id) return;
    const data = await getPublishedFormsByOwner(user.id);
    setForms(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    getPublishedFormsByOwner(user.id)
      .then((data) => {
        if (active) setForms(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setStatusMsg(err?.message || "Failed to load forms.");
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleCopyLink = async (formId) => {
    const url = `${window.location.origin}/f/${formId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(formId);
      setStatusMsg(`Copied link: ${url}`);
    } catch {
      setStatusMsg(url);
    }
  };

  const handleBuild = (form) => {
    navigate("/builder", { state: { sourceForm: form } });
  };

  const handleSaveFormData = async (form) => {
    try {
      const submissions = await listSubmissionsByForm(form.id);
      const fields =
        Array.isArray(form.snapshotFields) && form.snapshotFields.length
          ? form.snapshotFields
          : form.fields || [];

      const extracted = {
        formId: form.id,
        title: form.title,
        version: form.version,
        fields: fields.map((f) => ({
          id: f.id,
          label: f.label,
          type: f.type,
        })),
        submissions: (submissions || []).map((s) => ({
          id: s.id,
          submittedAt: s.submittedAt,
          respondent: s.respondent,
          answers: fields.reduce((acc, f) => {
            acc[f.label] = s.answers?.[f.id] ?? "";
            return acc;
          }, {}),
        })),
      };

      const blob = new Blob([JSON.stringify(extracted, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(form.title || "form").toLowerCase().replace(/\s+/g, "-")}-data.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg(`Saved JSON data for ${form.title || "Untitled Form"}`);
    } catch (err) {
      setStatusMsg(err?.message || "Failed to export form data.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800">Published Forms</h1>
        {statusMsg && <span className="text-xs text-slate-600">{statusMsg}</span>}
      </div>

      {forms.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No published forms yet.
        </div>
      ) : (
        <div className="space-y-3">
          {forms.map((form) => (
            <div
              key={form.id}
              onClick={() => navigate(`/f/${form.id}`)}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300"
            >
              <div>
                <p className="font-medium text-slate-900">
                  {form.title || "Untitled Form"}
                </p>
                <p className="text-xs text-slate-500">
                  v{form.version || 1} ·{" "}
                  {(form.snapshotFields || form.fields || []).length} fields
                </p>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleCopyLink(form.id)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copiedId === form.id ? "Copied" : "Copy Link"}
                </button>
                <button
                  type="button"
                  onClick={() => handleBuild(form)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Build
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveFormData(form)}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Save Form Data
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PublishedForms;
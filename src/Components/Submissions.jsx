import { useEffect, useState } from "react";
import {
  getFormById,
  listFormsByOwner,
  listSubmissionsByOwner,
  listSubmissionsBySubmitter,
} from "../api/db";
import { useAuth } from "../context/AuthContext";

const Submissions = () => {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [formsById, setFormsById] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const ownedSubs = await listSubmissionsByOwner(user.id);
        const submittedSubs = await listSubmissionsBySubmitter(user.id);
        const ownedForms = await listFormsByOwner(user.id);

        const allSubs = [...(ownedSubs || []), ...(submittedSubs || [])];
        const uniqueSubs = [];
        const seenIds = [];

        for (const sub of allSubs) {
          if (sub?.id && !seenIds.includes(sub.id)) {
            seenIds.push(sub.id);
            uniqueSubs.push(sub);
          }
        }

        const formMap = {};
        for (const form of ownedForms || []) {
          formMap[form.id] = form;
        }

        for (const sub of uniqueSubs) {
          if (sub.formId && !formMap[sub.formId]) {
            try {
              const form = await getFormById(sub.formId);
              if (form?.id) formMap[form.id] = form;
            } catch {
              // ignore missing form
            }
          }
        }

        if (!active) return;
        setFormsById(formMap);
        setSubmissions(uniqueSubs);
      } catch (err) {
        if (active) setError(err?.message || "Failed to load submissions.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const formatValue = (val) => {
    if (Array.isArray(val)) return val.join(", ");
    if (val === null || val === undefined || val === "") return "—";
    return String(val);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-6 text-sm text-slate-600">
        Loading submissions...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="mb-4 text-lg font-semibold text-slate-800">
        Submissions ({submissions.length})
      </h1>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No submissions yet.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const form = formsById[sub.formId];
            const fields =
              Array.isArray(form?.snapshotFields) && form.snapshotFields.length
                ? form.snapshotFields
                : form?.fields || [];

            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-4 border-b border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-900">
                      {form?.title || "Untitled Form"}
                    </p>
                    <p className="text-xs text-slate-500">
                      v{sub.formVersion || 1}
                      {sub.formOwnerId === user?.id
                        ? " · Owned form"
                        : " · Submitted by you"}
                      {sub.respondent?.name || sub.respondent?.email
                        ? ` · ${sub.respondent.name || sub.respondent.email}`
                        : ""}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {sub.submittedAt
                      ? new Date(sub.submittedAt).toLocaleString()
                      : ""}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  {fields.length > 0
                    ? fields.map((field) => (
                        <div key={field.id} className="flex gap-2">
                          <span className="min-w-40 font-medium text-slate-700">
                            {field.label}:
                          </span>
                          <span className="text-slate-900">
                            {formatValue(sub.answers?.[field.id])}
                          </span>
                        </div>
                      ))
                    : Object.entries(sub.answers || {}).map(([key, val]) => (
                        <div key={key} className="flex gap-2">
                          <span className="min-w-40 font-medium text-slate-700">
                            {key}:
                          </span>
                          <span className="text-slate-900">
                            {formatValue(val)}
                          </span>
                        </div>
                      ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Submissions;
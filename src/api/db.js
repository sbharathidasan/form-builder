const API_URL = "http://localhost:3001";

const request = async (path, options = {}) => {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} on ${path}: ${text || res.statusText}`);
  }

  if (res.status === 204) return null;
  return res.json();
};
const normalizeUser = (user) => (user ? { ...user } : null);

export const getUserByEmail = async (email) => {
  if (!email || typeof email !== "string") return null;
  const clean = email.trim().toLowerCase();
  if (!clean) return null;

  const users = await request(`/users?email=${encodeURIComponent(clean)}`);
  const match = users.find((u) => (u.email || "").toLowerCase() === clean);
  return normalizeUser(match || null);
};

export const createUser = async ({ name, email, password }) => {
  if (typeof email !== "string" || !email.trim()) {
    throw new Error("Email is required");
  }
  const cleanEmail = email.trim().toLowerCase();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const created = await request("/users", {
    method: "POST",
    body: JSON.stringify({
      id,
      name: (name || "").trim(),
      email: cleanEmail,
      password,
      createdAt,
    }),
  });

  return normalizeUser(created);
};

export const listFormsByOwner = async (ownerId) => {
  if (!ownerId) return [];
  return request(`/forms?ownerId=${encodeURIComponent(ownerId)}`);
};

export const getFormById = async (formId) => {
  if (!formId) return null;
  return request(`/forms/${encodeURIComponent(formId)}`);
};

export const createForm = async ({ ownerId, title = "Untitled Form", description="",fields = [] }) => {
  if (!ownerId) throw new Error("ownerId is required to create a form");
  const now = new Date().toISOString();

  return request("/forms", {
    method: "POST",
    body: JSON.stringify({
      id: crypto.randomUUID(),
      ownerId,
      title: title.trim() || "Untitled Form",
      status: "draft",
      isPublic: false,
      version: 1,
      fields,
      description: description.trim(),
      snapshotFields: [],
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    }),
  });
};

export const updateForm = async (formId, patch = {}) => {
  if (!formId) throw new Error("formId is required to update a form");
  return request(`/forms/${encodeURIComponent(formId)}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...patch,
      updatedAt: new Date().toISOString(),
    }),
  });
};

export const publishForm = async (form) => {
  if (!form?.id) throw new Error("A saved form with an id is required to publish");
  const nextVersion = (form.version || 0) + 1;
  const snapshotFields = structuredClone(form.fields || []);

  return updateForm(form.id, {
    status: "published",
    isPublic: true,
    version: nextVersion,
    snapshotFields,
    publishedAt: new Date().toISOString(),
  });
};

export const createSubmission = async ({
  form,
  answers = {},
  respondent = { name: "", email: "" },
  submittedByUserId = null,
}) => {
  if (!form?.id) throw new Error("form with an id is required to submit");
  if (!form?.ownerId) throw new Error("form with an ownerId is required to submit");

  return request("/submissions", {
    method: "POST",
    body: JSON.stringify({
      id: crypto.randomUUID(),
      formId: form.id,
      formOwnerId: form.ownerId,
      submittedByUserId: submittedByUserId || null,
      formVersion: form.version || 1,
      respondent: {
        name: (respondent?.name || "").trim(),
        email: (respondent?.email || "").trim().toLowerCase(),
      },
      answers,
      submittedAt: new Date().toISOString(),
    }),
  });
};

export const listSubmissionsByForm = async (formId) => {
  if (!formId) return [];
  return request(`/submissions?formId=${encodeURIComponent(formId)}`);
};

export const listSubmissionsByOwner = async (ownerId) => {
  if (!ownerId) return [];
  return request(`/submissions?formOwnerId=${encodeURIComponent(ownerId)}`);
};

export const listSubmissionsBySubmitter = async (userId) => {
  if (!userId) return [];
  return request(`/submissions?submittedByUserId=${encodeURIComponent(userId)}`);
};
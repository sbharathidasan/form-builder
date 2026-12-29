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

export const getPublicFormById = async (formId) => {
  if (!formId) return null;
  const form = await getFormById(formId);
  if (!form || form.status !== "published" || !form.isPublic) return null;
  return form;
};

export const getDraftsByOwner = async (ownerId) => {
  if (!ownerId) return [];
  const data = await request(
    `/forms?ownerId=${encodeURIComponent(ownerId)}&status=draft`
  );
  return Array.isArray(data) ? data : [];
};

export const getPublishedFormsByOwner = async (ownerId) => {
  if (!ownerId) return [];
  const data = await request(
    `/forms?ownerId=${encodeURIComponent(ownerId)}&status=published`
  );
  return Array.isArray(data) ? data : [];
};

export const createForm = async ({
  ownerId,
  title = "Untitled Form",
  description = "",
  fields = [],
  sourceFormId = null,
}) => {
  if (!ownerId) throw new Error("ownerId is required to create a form");
  const now = new Date().toISOString();

  return request("/forms", {
    method: "POST",
    body: JSON.stringify({
      id: crypto.randomUUID(),
      ownerId,
      sourceFormId,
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

export const deleteForm = async (formId) => {
  if (!formId) throw new Error("formId is required to delete a form");
  return request(`/forms/${encodeURIComponent(formId)}`, {
    method: "DELETE",
  });
};

export const publishForm = async (form) => {
  if (!form?.id) throw new Error("A saved form with an id is required to publish");
  const nextVersion = (form.version || 0) + 1;
  const snapshotFields = structuredClone(form.fields || []);
  const now = new Date().toISOString();

  if (form.status === "draft" && form.sourceFormId) {
    const existing = await getFormById(form.sourceFormId).catch(() => null);
    const version = (existing?.version || form.version || 0) + 1;
    const published = await updateForm(form.sourceFormId, {
      title: form.title,
      description: form.description,
      fields: form.fields,
      status: "published",
      isPublic: true,
      version,
      snapshotFields,
      publishedAt: now,
    });
    await deleteForm(form.id);
    return published;
  }

  if (form.status === "draft") {
    const published = await request("/forms", {
      method: "POST",
      body: JSON.stringify({
        id: crypto.randomUUID(),
        ownerId: form.ownerId,
        sourceFormId: null,
        title: form.title,
        description: form.description,
        status: "published",
        isPublic: true,
        version: nextVersion,
        fields: form.fields,
        snapshotFields,
        publishedAt: now,
        createdAt: form.createdAt || now,
        updatedAt: now,
      }),
    });
    await deleteForm(form.id);
    return published;
  }

  return updateForm(form.id, {
    status: "published",
    isPublic: true,
    version: nextVersion,
    snapshotFields,
    publishedAt: now,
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
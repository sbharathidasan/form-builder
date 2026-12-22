const DB_KEY = "fb_db";

const INITIAL_DB = {
  users: [],
  session: null, // { userId, email } when logged in
  submissions: [],
};

export const loadDb=() =>{
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DB));
      return { ...INITIAL_DB };
    }
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      session: parsed.session ?? null,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
  } catch {
    return { ...INITIAL_DB };
  }
}

export const saveDb=(nextDb)=> {
  localStorage.setItem(DB_KEY, JSON.stringify(nextDb));
}

export const updateDb=(updater)=> {
  const current = loadDb();
  const next = updater(current);
  saveDb(next);
  return next;
}
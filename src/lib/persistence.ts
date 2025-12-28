export const API_STATE_URL = '/api/state';

export const loadPersistedState = async () => {
  try {
    const res = await fetch(API_STATE_URL);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
};

export const savePersistedState = async (state) => {
  try {
    await fetch(API_STATE_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
  } catch (e) {
    // ignore network/file errors (app still works in-memory)
  }
};

/** A letter that is not sealed yet, so that nothing is lost when the phone closes the planner. */
const KEY = 'edit2027:letter';
export const readDraft = () => { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } };
export const keepDraft = (text: string) => { try { if (text) localStorage.setItem(KEY, text); else localStorage.removeItem(KEY); } catch { /* it stays on the page */ } };

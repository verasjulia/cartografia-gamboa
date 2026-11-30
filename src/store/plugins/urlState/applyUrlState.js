import { isEmptyObject } from "../../../common/utilities";
import { SCHEMA } from "./schema";
import URLState from "./urlState";

export function applyUrlState(state) {
  // keys kept out of the URL (schema `notInUrl`): removed, e.g. from old
  // links that still carry ?lat=...&lng=...&zoom=...
  const cleaner = new URLState();
  const stale = Object.values(SCHEMA).filter(
    (s) => s.notInUrl && cleaner.url.searchParams.has(s.key)
  );
  if (stale.length) {
    stale.forEach((s) => cleaner.delete(s.key));
    cleaner.serialize();
  }

  const urlState = new URLState().deserialize();
  if (isEmptyObject(urlState)) return state;

  const nextState = { ...state };

  Object.values(SCHEMA).forEach((s) => {
    try {
      s.rehydrate(nextState, urlState);
    } catch (err) {
      console.error(err);
    }
  });

  return nextState;
}

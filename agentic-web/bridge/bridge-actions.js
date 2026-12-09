import { definitions } from "../site-actions.js";
// No private data or writes exposed. Explicit same-origin only pending peer review.
export function registerActions(registry){for(const action of definitions())registry.register({...action,availability:"bridge",callerOrigins:[new URL(import.meta.url).origin]});}

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const fail = (status, message) => { throw new HttpError(status, message); };
export const idPattern = /^[a-f\d]{24}$/i;
export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role });

import type { Database, User } from "./store";

export function withoutUserCredentials(user: User): User {
  const clean = { ...user };
  delete clean.password;
  delete clean.passwordHash;
  return clean;
}
export function withoutCrmCredentials(db: Database): Database {
  return { ...db, users: db.users.map(withoutUserCredentials), passwordResets: [] };
}
export function hasCrmCredentials(db: Database): boolean {
  return db.users.some(u => u.password !== undefined || u.passwordHash !== undefined) || Boolean(db.passwordResets?.length);
}

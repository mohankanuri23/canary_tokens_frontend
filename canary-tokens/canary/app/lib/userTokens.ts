export type UserToken = {
  id: string;
  name: string;
  typeId: string;
  typeTitle: string;
  callbackUrl: string;
  triggerUrl?: string;
  documentPath?: string;
  alertEmail?: string;
  secret?: string;
  schedule?: string;
  createdAt: string;
  status: "Active" | "Deployed";
};

const STORAGE_KEY = "canary-tokens.userTokens.v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadUserTokens(): UserToken[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isUserToken);
  } catch {
    return [];
  }
}

export function getUserTokenById(id: string): UserToken | undefined {
  return loadUserTokens().find((t) => t.id === id);
}

function isUserToken(x: unknown): x is UserToken {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.name === "string" &&
    typeof o.typeId === "string" &&
    typeof o.typeTitle === "string" &&
    typeof o.callbackUrl === "string" &&
    (typeof o.documentPath === "undefined" || typeof o.documentPath === "string") &&
    typeof o.createdAt === "string" &&
    (o.status === "Active" || o.status === "Deployed")
  );
}

export function addUserToken(input: {
  name: string;
  typeId: string;
  typeTitle: string;
  callbackUrl: string;
  triggerUrl?: string;
  documentPath?: string;
  alertEmail?: string;
  secret?: string;
  schedule?: string;
}): UserToken {
  const token: UserToken = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `tok-${Date.now()}`,
    name: input.name.trim(),
    typeId: input.typeId,
    typeTitle: input.typeTitle,
    callbackUrl: input.callbackUrl.trim(),
    triggerUrl: input.triggerUrl?.trim() || undefined,
    documentPath: input.documentPath?.trim() || undefined,
    alertEmail: input.alertEmail?.trim() || undefined,
    secret: input.secret?.trim() || undefined,
    schedule: input.schedule?.trim() || undefined,
    createdAt: new Date().toISOString(),
    status: "Active"
  };

  if (!isBrowser()) return token;

  const existing = loadUserTokens();
  existing.unshift(token);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  window.dispatchEvent(new Event("canary-tokens-updated"));
  return token;
}

export function updateUserToken(
  id: string,
  patch: Partial<
    Pick<UserToken, "name" | "typeId" | "typeTitle" | "callbackUrl" | "triggerUrl" | "documentPath" | "alertEmail" | "secret" | "schedule" | "status">
  >
): UserToken | undefined {
  if (!isBrowser()) return undefined;
  const existing = loadUserTokens();
  const idx = existing.findIndex((t) => t.id === id);
  if (idx < 0) return undefined;

  const cur = existing[idx]!;
  const next: UserToken = {
    ...cur,
    ...patch,
    name: (patch.name ?? cur.name).trim(),
    callbackUrl: (patch.callbackUrl ?? cur.callbackUrl).trim(),
    triggerUrl: (patch.triggerUrl ?? cur.triggerUrl)?.trim() || undefined,
    documentPath: (patch.documentPath ?? cur.documentPath)?.trim() || undefined,
    alertEmail: (patch.alertEmail ?? cur.alertEmail)?.trim() || undefined,
    secret: (patch.secret ?? cur.secret)?.trim() || undefined,
    schedule: (patch.schedule ?? cur.schedule)?.trim() || undefined
  };

  existing[idx] = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  window.dispatchEvent(new Event("canary-tokens-updated"));
  return next;
}

export function removeUserToken(id: string): void {
  if (!isBrowser()) return;
  const next = loadUserTokens().filter((t) => t.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("canary-tokens-updated"));
}

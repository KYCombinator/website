export type LouiesVoter = { name: string; email: string };

export function parseLouiesVoter(input: unknown): LouiesVoter | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const { name, email } = input as Record<string, unknown>;
  if (typeof name !== "string" || typeof email !== "string") return null;
  if (/[\u0000-\u001f\u007f]/.test(name) || /[\u0000-\u001f\u007f]/.test(email)) return null;
  const cleanName = name.trim().replace(/\s+/g, " ");
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanName || cleanName.length > 120 || cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(cleanEmail)) return null;
  return { name: cleanName, email: cleanEmail };
}

// Neutralize spreadsheet formula prefixes in user-provided values.
export function louiesCsvCell(value: string) {
  const safe = /^\s*[=+\-@\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

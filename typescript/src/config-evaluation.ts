// Pure counterpart of config_evaluation.py. No transport, tenant authority or effects.
const RULES = [
  ["CFG-01", "mfa_required", true, "high"],
  ["CFG-02", "tls_required", true, "high"],
  ["CFG-03", "public_admin_access", false, "high"],
  ["CFG-04", "audit_logging_enabled", true, "medium"],
  ["CFG-05", "backups_encrypted", true, "medium"],
] as const;
type Field = typeof RULES[number][1];
export type ConfigurationSnapshot = {schema_version: 1} & Record<Field, boolean | null>;
export type ConfigurationCheck = {
  rule_id: typeof RULES[number][0]; field: Field; expected: boolean;
  observed: boolean | null; severity: "high" | "medium"; status: "pass" | "fail" | "unknown";
};
export type ConfigurationAssessment = {
  schema_version: 1; ruleset: "configuration-baseline-v1"; input_digest: string;
  checks: ConfigurationCheck[]; status: "findings" | "incomplete" | "pass";
  security_guarantee: false; result_digest: string;
};
function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return "{" + Object.keys(obj).sort().map(k => JSON.stringify(k) + ":" + canonical(obj[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}
async function digest(value: unknown): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical(value)));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, "0")).join("");
}
export async function evaluateConfiguration(raw: unknown): Promise<ConfigurationAssessment> {
  if (typeof window !== "undefined") throw Error("SERVER_ONLY");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("CONFIG_INVALID");
  const input = raw as Record<string, unknown>;
  const keys = ["schema_version", ...RULES.map(r => r[1])];
  if (Reflect.ownKeys(input).length !== keys.length ||
      keys.some(k => !Object.hasOwn(input, k) || !Object.getOwnPropertyDescriptor(input, k)?.enumerable ||
        !Object.hasOwn(Object.getOwnPropertyDescriptor(input, k)!, "value")) ||
      input.schema_version !== 1) throw Error("CONFIG_INVALID");
  const snapshot = {schema_version: 1} as ConfigurationSnapshot;
  for (const [, field] of RULES) {
    const observed = input[field];
    if (observed !== null && typeof observed !== "boolean") throw Error("CONFIG_INVALID");
    snapshot[field] = observed;
  }
  const checks: ConfigurationCheck[] = RULES.map(([rule_id, field, expected, severity]) => ({
    rule_id, field, expected, severity, observed: snapshot[field],
    status: snapshot[field] === null ? "unknown" : snapshot[field] === expected ? "pass" : "fail",
  }));
  const status = checks.some(c => c.status === "fail") ? "findings" :
    checks.some(c => c.status === "unknown") ? "incomplete" : "pass";
  const body: Omit<ConfigurationAssessment, "result_digest"> = {
    schema_version: 1, ruleset: "configuration-baseline-v1", input_digest: await digest(snapshot),
    checks, status, security_guarantee: false,
  };
  return {...body, result_digest: await digest(body)};
}

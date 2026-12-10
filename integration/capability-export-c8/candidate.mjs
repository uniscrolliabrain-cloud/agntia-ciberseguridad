// MT08: source-only C8 candidate. No auto-registration, credentials or HTTP routes.
// The host supplies its original C8 validator, approved contracts and claim-bound bridge.
const names = Object.freeze({
  'security.assets.read': 'assets.read',
  'security.findings.read': 'findings.read',
  'security.jobs.read': 'jobs.read',
});
const ids = Object.keys(names);
const hex32 = /^[a-f0-9]{32}$/;
const hex64 = /^[a-f0-9]{64}$/;
const tenant = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const bounded = value => typeof value === 'string' && value.length > 0 && value.length <= 200;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const only = (value, keys) => record(value) && Reflect.ownKeys(value).every(key => keys.includes(key));
function fail(code) { const error = new Error(code); error.code = code; return error; }
function abort(signal) { if (signal.aborted) throw fail('CYBER_C8_ABORT_BEFORE_DISPATCH'); }
function freeze(value) {
  if (value !== null && typeof value === 'object') { for (const child of Object.values(value)) freeze(child); Object.freeze(value); }
  return value;
}

// Adapter for the SDK's existing injected fetch option; construct per claim.
// Does not authorize a request, change its target/headers, or retry it.
export function claimFetch(signal, transport = globalThis.fetch) {
  if (!(signal instanceof AbortSignal) || typeof transport !== 'function') throw fail('CYBER_C8_TRANSPORT_REQUIRED');
  return async (input, init = {}) => {
    abort(signal);
    const signals = [signal];
    if (init.signal) signals.push(init.signal);
    if (input instanceof Request) signals.push(input.signal);
    const combined = AbortSignal.any(signals);
    abort(combined);
    return transport(input, { ...init, signal: combined });
  };
}

// The original host bridge owns native validation and authorization. This extra
// boundary checks the returned projection against the invocation's pinned scope.
function projection(result, capability, ctx, resourceId) {
  const fields = ['schemaVersion','tenantId','actorId','capability','delegationId','resourceId','items','coverage','securityGuarantee'];
  if (!only(result, fields) || fields.some(key => !own(result,key)) ||
      result.schemaVersion !== '2.0' || result.tenantId !== ctx.tenantId || result.actorId !== ctx.actorId ||
      result.capability !== capability || result.resourceId !== resourceId || !hex32.test(result.delegationId) ||
      result.coverage !== 'not_reported' || result.securityGuarantee !== false ||
      !Array.isArray(result.items) || result.items.length > 100) throw fail('CYBER_C8_RESULT_MISMATCH');
  if (capability === 'assets.read' && (result.items.length !== 1 || result.items[0]?.id !== resourceId)) throw fail('CYBER_C8_RESULT_MISMATCH');
  const seen = new Set();
  for (const item of result.items) {
    const idPattern = capability === 'findings.read' ? hex64 : hex32;
    if (!only(item,['id','state','revision','severity']) || typeof item.id !== 'string' || !idPattern.test(item.id) ||
        typeof item.state !== 'string' || item.state.length < 1 || item.state.length > 64 || seen.has(item.id) ||
        (own(item,'revision') && (!Number.isSafeInteger(item.revision) || item.revision < 0)) ||
        (own(item,'severity') && !['critical','high','medium','low','info','unknown'].includes(item.severity))) throw fail('CYBER_C8_RESULT_MISMATCH');
    seen.add(item.id);
  }
  const output = structuredClone(result);
  if (Buffer.byteLength(JSON.stringify(output),'utf8') > 65536) throw fail('CYBER_C8_RESULT_BUDGET');
  return output;
}

// resolveInvocation(ctx, id) must be a trusted host-only resolver of the active
// authorized claim. It returns {identity, resourceId, bridge}, with a bridge
// scoped to that exact operation/resource and using claimFetch(ctx.signal).
// It must not issue/consume a delegation as a side effect of resolving context.
// This candidate is NOT a loader, policy engine, receipt generator or release.
export function createCandidatePackage({ manifest, validateCapabilityPackage, resolveInvocation } = {}) {
  if (typeof window !== 'undefined') throw fail('CYBER_C8_SERVER_ONLY');
  if (typeof validateCapabilityPackage !== 'function' || typeof resolveInvocation !== 'function') throw fail('CYBER_C8_HOST_REQUIRED');
  const executors = Object.fromEntries(ids.map(id => [id, async (input, ctx) => {
    if (!record(input) || Reflect.ownKeys(input).length !== 0) throw fail('CYBER_C8_CLOSED_INPUT');
    if (!record(ctx) || typeof ctx.tenantId !== 'string' || !tenant.test(ctx.tenantId) ||
        !bounded(ctx.actorId) || !bounded(ctx.idempotencyKey) || !(ctx.signal instanceof AbortSignal)) throw fail('CYBER_C8_CONTEXT_REQUIRED');
    const invocation = Object.freeze({tenantId:ctx.tenantId, actorId:ctx.actorId, idempotencyKey:ctx.idempotencyKey, signal:ctx.signal});
    abort(invocation.signal);
    const resolved = await resolveInvocation(invocation,id);
    abort(invocation.signal);
    const identity = resolved?.identity;
    const resourceId = resolved?.resourceId;
    if (!only(identity,['tenantId','actorId','agentId','policyRevision']) ||
        identity.tenantId !== invocation.tenantId || identity.actorId !== invocation.actorId ||
        !bounded(identity.agentId) || !bounded(identity.policyRevision) ||
        typeof resourceId !== 'string' || !hex32.test(resourceId) || typeof resolved.bridge?.read !== 'function') throw fail('CYBER_C8_SCOPE_DENIED');
    const pinnedIdentity = Object.freeze(structuredClone(identity));
    abort(invocation.signal);
    try {
      const result = await resolved.bridge.read(pinnedIdentity,{capability:names[id]});
      if (invocation.signal.aborted) throw fail('CYBER_C8_ABORT_AFTER_DISPATCH');
      return {output:projection(result,names[id],invocation,resourceId)};
    } catch { // Cannot infer whether the one-use delegation was consumed.
      throw fail('outcome_unknown');
    }
  }]));
  // Use the actual host validator; no copy of C8 or Zod schema in the child.
  const parsed = validateCapabilityPackage({manifest:structuredClone(manifest),executors});
  const value = parsed.manifest;
  if (value.packageName !== '@agntia/ciberseguridad' || value.origin !== 'agntia-ciberseguridad' || value.contractVersion !== 1 ||
      value.capabilities.length !== ids.length || new Set(value.capabilities.map(c=>c.id)).size !== ids.length) throw fail('CYBER_C8_MANIFEST_SCOPE');
  for (const c of value.capabilities) {
    if (!ids.includes(c.id) || c.version !== '2.0.0' || c.kind !== 'tool' || !record(c.inputs) || Object.keys(c.inputs).length ||
        c.idempotency !== 'at-most-once' || c.retryable !== false || c.compensatable !== false ||
        !c.sideEffects.some(e=>e.kind === 'external_write' && e.target === 'delegation.consume' && e.reversible === false)) throw fail('CYBER_C8_CONTRACT_EFFECT_REQUIRED');
  }
  return Object.freeze({manifest:freeze(structuredClone(value)),executors:Object.freeze(executors)});
}

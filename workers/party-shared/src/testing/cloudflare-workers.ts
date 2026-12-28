// ============================================================
// Cloudflare Workers test shim — base DurableObject for Node Vitest suites
// ============================================================

export class DurableObject<Env = unknown> {
  protected ctx: DurableObjectState
  protected env: Env

  constructor(ctx: DurableObjectState, env: Env) {
    this.ctx = ctx
    this.env = env
  }
}

// The Workers runtime's module, for tests that run in Node: the base class a
// Durable Object extends, and nothing else (vitest.config.ts aliases it).

export class DurableObject<Env = unknown> {
  protected ctx: DurableObjectState
  protected env: Env

  constructor(ctx: DurableObjectState, env: Env) {
    this.ctx = ctx
    this.env = env
  }
}

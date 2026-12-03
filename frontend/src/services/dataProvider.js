import { INITIAL_SNAPSHOT } from '../data/fixtures';

/**
 * Clean Data Provider seam (Rulebook Section 5.3 compliant):
 * - Round 1 (before Dec 11): StaticFixtureProvider serves deterministic client-side fixtures.
 * - Round 3 (Dec 11–20): Swap implementation to FastApiRestProvider pointing to FastAPI + Postgres.
 */
export class StaticFixtureProvider {
  loadInitialSnapshot() {
    return structuredClone(INITIAL_SNAPSHOT);
  }
}

export const activeDataProvider = new StaticFixtureProvider();

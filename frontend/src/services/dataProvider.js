import { INITIAL_SNAPSHOT } from '../data/fixtures';

const STORAGE_KEY = 'loanscout_app_state_v2';

/**
 * Clean Data Provider seam (Rulebook Section 5.3 compliant):
 * - Static/local mode: persists interactive state to localStorage with deterministic reset.
 * - Round 3 (Dec 11–20): Swap implementation to FastApiRestProvider pointing to FastAPI + Postgres.
 */
export class LocalStorageDataProvider {
  loadInitialSnapshot() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.applicants) && Array.isArray(parsed.ewsBorrowers)) {
            return parsed;
          }
        }
      }
    } catch {
      // Fallback to clean fixture snapshot if localStorage is corrupted or unavailable
    }
    return structuredClone(INITIAL_SNAPSHOT);
  }

  saveSnapshot(snapshot) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      }
    } catch {
      // Ignore storage quota errors in demo environments
    }
  }

  resetSnapshot() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    return structuredClone(INITIAL_SNAPSHOT);
  }
}

export const activeDataProvider = new LocalStorageDataProvider();

// Simple in-memory store for LinkedIn OAuth state
// This acts as a fallback when cookies don't persist through redirects

interface StateEntry {
  state: string;
  timestamp: number;
}

// In-memory store (cleared on server restart)
const stateStore = new Map<string, StateEntry>();

// Clean up old entries every 10 minutes
const CLEANUP_INTERVAL = 10 * 60 * 1000; // 10 minutes
const STATE_EXPIRY = 10 * 60 * 1000; // 10 minutes

// Cleanup function
function cleanup() {
  const now = Date.now();
  for (const [key, entry] of stateStore.entries()) {
    if (now - entry.timestamp > STATE_EXPIRY) {
      stateStore.delete(key);
    }
  }
}

// Run cleanup periodically
if (typeof setInterval !== 'undefined') {
  setInterval(cleanup, CLEANUP_INTERVAL);
}

export function storeState(state: string): void {
  stateStore.set(state, {
    state,
    timestamp: Date.now(),
  });
  
  // Cleanup old entries
  cleanup();
}

export function validateState(state: string): boolean {
  const entry = stateStore.get(state);
  
  if (!entry) {
    return false;
  }
  
  // Check if expired
  if (Date.now() - entry.timestamp > STATE_EXPIRY) {
    stateStore.delete(state);
    return false;
  }
  
  // Valid state found, remove it (one-time use)
  stateStore.delete(state);
  return true;
}

export function getStoreSize(): number {
  return stateStore.size;
}



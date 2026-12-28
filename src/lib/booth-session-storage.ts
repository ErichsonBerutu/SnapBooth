import type { TemplateLayoutVariant } from "@/types/template";

export const BOOTH_SESSION_KEY = "snapbooth:captured-session";

export interface CapturedPhoto {
  id: string;
  slotIndex: number;
  dataUrl: string;
  width: number;
  height: number;
  capturedAt: string;
  mirrored: boolean;
}

export interface BoothSessionData {
  templateId: string;
  layoutVariant: TemplateLayoutVariant;
  photoCount: 3 | 4;
  photos: CapturedPhoto[];
  completedAt: string;
}

const IDB_NAME = "snapbooth-client-store";
const IDB_STORE = "sessions";
const IDB_KEY = "latest-session";

function canUseSessionStorage(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.sessionStorage !== "undefined"
  );
}

function openSessionDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveToIndexedDb(session: BoothSessionData): Promise<boolean> {
  const db = await openSessionDb();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const store = tx.objectStore(IDB_STORE);
      store.put(session, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

async function loadFromIndexedDb(): Promise<BoothSessionData | null> {
  const db = await openSessionDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as BoothSessionData | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function clearIndexedDb(): Promise<void> {
  const db = await openSessionDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

function isValidSessionData(value: unknown): value is BoothSessionData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<BoothSessionData>;
  return (
    typeof candidate.templateId === "string" &&
    candidate.templateId.trim().length > 0 &&
    (candidate.photoCount === 3 || candidate.photoCount === 4) &&
    Array.isArray(candidate.photos) &&
    candidate.photos.every(
      (p) =>
        p &&
        typeof p.dataUrl === "string" &&
        p.dataUrl.startsWith("data:image/")
    )
  );
}

/**
 * Keeps all captured photos strictly on the client.
 * Saves to IndexedDB (handles multi-MB full-res PNGs reliably) and also writes
 * a copy/pointer to sessionStorage when within browser storage quota.
 */
export async function saveBoothSession(
  session: BoothSessionData
): Promise<{ storage: "sessionStorage" | "indexedDB" | "memory" }> {
  const idbOk = await saveToIndexedDb(session);

  if (canUseSessionStorage()) {
    try {
      window.sessionStorage.setItem(BOOTH_SESSION_KEY, JSON.stringify(session));
      return { storage: "sessionStorage" };
    } catch {
      // Full-resolution PNGs can exceed sessionStorage's ~5MB quota; store metadata pointer instead.
      try {
        const metaOnly = {
          templateId: session.templateId,
          layoutVariant: session.layoutVariant,
          photoCount: session.photoCount,
          completedAt: session.completedAt,
          storedInIndexedDb: true,
        };
        window.sessionStorage.setItem(
          BOOTH_SESSION_KEY,
          JSON.stringify(metaOnly)
        );
      } catch {
        // Ignore storage errors gracefully.
      }
      if (idbOk) return { storage: "indexedDB" };
    }
  }

  return { storage: idbOk ? "indexedDB" : "memory" };
}

export function loadBoothSessionSync(): BoothSessionData | null {
  if (!canUseSessionStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(BOOTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidSessionData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function loadBoothSession(): Promise<BoothSessionData | null> {
  const fromSession = loadBoothSessionSync();
  if (fromSession) return fromSession;

  const fromIdb = await loadFromIndexedDb();
  return isValidSessionData(fromIdb) ? fromIdb : null;
}

export async function clearBoothSession(): Promise<void> {
  if (canUseSessionStorage()) {
    try {
      window.sessionStorage.removeItem(BOOTH_SESSION_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  await clearIndexedDb();
}

import { create } from "zustand";
import { analyzeResume } from "./groq";
import { generateUUID } from "./utils";

// ---------- File storage (IndexedDB) ----------

const DB_NAME = "resume-analyzer";
const FILE_STORE = "files";

const openDB = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
            if (!request.result.objectStoreNames.contains(FILE_STORE)) {
                request.result.createObjectStore(FILE_STORE);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

const withFiles = async <T>(
    mode: IDBTransactionMode,
    run: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const request = run(db.transaction(FILE_STORE, mode).objectStore(FILE_STORE));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

// ---------- Key-value storage (localStorage) ----------

const KV_PREFIX = "kv:";

const matchPattern = (pattern: string, key: string) =>
    new RegExp(`^${pattern.split("*").map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`).test(key);

// ---------- Store ----------

interface AppStore {
    isLoading: boolean;
    error: string | null;
    clearError: () => void;
    fs: {
        upload: (files: File[]) => Promise<StoredFile | undefined>;
        read: (path: string) => Promise<Blob | undefined>;
        delete: (path: string) => Promise<void>;
        readDir: () => Promise<StoredFile[]>;
    };
    ai: {
        feedback: (resumeText: string, instructions: string) => Promise<string | undefined>;
    };
    kv: {
        get: (key: string) => Promise<string | null>;
        set: (key: string, value: string) => Promise<boolean>;
        delete: (key: string) => Promise<boolean>;
        list: (pattern: string, returnValues?: boolean) => Promise<string[] | KVItem[]>;
        flush: () => Promise<boolean>;
    };
}

export const useAppStore = create<AppStore>((set) => ({
    isLoading: false,
    error: null,
    clearError: () => set({ error: null }),

    fs: {
        upload: async (files: File[]) => {
            const file = files[0];
            if (!file) return undefined;
            const path = `files/${generateUUID()}-${file.name}`;
            await withFiles("readwrite", (store) => store.put(file, path));
            return { name: file.name, path };
        },
        read: async (path: string) => {
            const blob = await withFiles<Blob | undefined>("readonly", (store) => store.get(path));
            return blob ?? undefined;
        },
        delete: async (path: string) => {
            await withFiles("readwrite", (store) => store.delete(path));
        },
        readDir: async () => {
            const keys = await withFiles<IDBValidKey[]>("readonly", (store) => store.getAllKeys());
            return keys.map((key) => {
                const path = String(key);
                return { name: path.split("/").pop() ?? path, path };
            });
        },
    },

    ai: {
        feedback: async (resumeText: string, instructions: string) => {
            try {
                set({ error: null });
                return await analyzeResume(resumeText, instructions);
            } catch (err) {
                const msg = err instanceof Error ? err.message : "AI analysis failed";
                set({ error: msg });
                return undefined;
            }
        },
    },

    kv: {
        get: async (key: string) => localStorage.getItem(KV_PREFIX + key),
        set: async (key: string, value: string) => {
            localStorage.setItem(KV_PREFIX + key, value);
            return true;
        },
        delete: async (key: string) => {
            localStorage.removeItem(KV_PREFIX + key);
            return true;
        },
        list: async (pattern: string, returnValues = false) => {
            const items: KVItem[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const storageKey = localStorage.key(i);
                if (!storageKey?.startsWith(KV_PREFIX)) continue;
                const key = storageKey.slice(KV_PREFIX.length);
                if (matchPattern(pattern, key)) {
                    items.push({ key, value: localStorage.getItem(storageKey) ?? "" });
                }
            }
            return returnValues ? items : items.map((item) => item.key);
        },
        flush: async () => {
            const toRemove: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key?.startsWith(KV_PREFIX)) toRemove.push(key);
            }
            toRemove.forEach((key) => localStorage.removeItem(key));
            return true;
        },
    },
}));

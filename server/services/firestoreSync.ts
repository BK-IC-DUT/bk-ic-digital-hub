// Cloud Firestore Synchronization Engine for BK-IC Digital Hub
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, cert, getApps, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import type { DatabaseSchema } from '../db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../');

let firestoreInstance: Firestore | null = null;
let isInitialized = false;

function getServiceAccountCredentials(): any | null {
  // 1. Check environment variable (Used on Render / Production)
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const raw = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
      return JSON.parse(raw);
    } catch (err) {
      console.error('[FirestoreSync] ⚠ Failed to parse FIREBASE_SERVICE_ACCOUNT environment variable:', err);
    }
  }

  // 2. Check Render secret file path: /etc/secrets/firebase-service-account.json
  const renderSecretPath = '/etc/secrets/firebase-service-account.json';
  if (fs.existsSync(renderSecretPath)) {
    try {
      const raw = fs.readFileSync(renderSecretPath, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('[FirestoreSync] ⚠ Failed to read Render secret file:', err);
    }
  }

  // 3. Check local root file: firebase-service-account.json
  const localSecretPath = path.join(ROOT_DIR, 'firebase-service-account.json');
  if (fs.existsSync(localSecretPath)) {
    try {
      const raw = fs.readFileSync(localSecretPath, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('[FirestoreSync] ⚠ Failed to read local firebase-service-account.json file:', err);
    }
  }

  return null;
}

export function initFirestore(): Firestore | null {
  if (process.env.DISABLE_FIRESTORE_SYNC === '1') return null;
  if (isInitialized) return firestoreInstance;
  isInitialized = true;

  const credentials = getServiceAccountCredentials();
  if (!credentials) {
    console.log('[FirestoreSync] ℹ No Firebase service account credentials found. Using local JSON storage mode.');
    return null;
  }

  try {
    const existingApps = getApps();
    let app: App;
    if (existingApps.length === 0) {
      app = initializeApp({
        credential: cert(credentials),
        projectId: credentials.project_id || 'bk-ic-digital-hub'
      });
    } else {
      app = existingApps[0];
    }

    firestoreInstance = getFirestore(app);
    try {
      firestoreInstance.settings({ ignoreUndefinedProperties: true });
    } catch {}
    console.log(`[FirestoreSync] ✓ Connected to Cloud Firestore database for project: ${credentials.project_id}`);
    return firestoreInstance;
  } catch (err) {
    console.error('[FirestoreSync] ⚠ Error initializing Firebase Admin SDK:', err);
    return null;
  }
}

/**
 * Load complete dataset from Cloud Firestore on server boot.
 * If Cloud Firestore is empty (first run), seeds it with local data.
 */
export async function loadCloudData(localFallback: DatabaseSchema): Promise<DatabaseSchema> {
  const db = initFirestore();
  if (!db) return localFallback;

  try {
    const colRef = db.collection('bkic_data');
    const snapshot = await colRef.get();

    if (snapshot.empty) {
      console.log('[FirestoreSync] ℹ Cloud Firestore is empty. Initializing and seeding with current BK-IC dataset...');
      await saveCloudData(localFallback);
      return localFallback;
    }

    const merged: Partial<DatabaseSchema> = { ...localFallback };
    let applicationsAreSharded = false;
    snapshot.forEach(doc => {
      const docData = doc.data();
      if (doc.id === 'applications' && docData?.sharded === true) {
        applicationsAreSharded = true;
        merged.applications = [];
        return;
      }
      if (docData && docData.items !== undefined) {
        // For essential seed collections (units, users), prevent empty cloud collection from overwriting
        const isSeedCollection = doc.id === 'units' || doc.id === 'users';
        if (
          isSeedCollection &&
          Array.isArray(docData.items) &&
          docData.items.length === 0 &&
          Array.isArray((localFallback as any)[doc.id]) &&
          (localFallback as any)[doc.id].length > 0
        ) {
          console.log(`[FirestoreSync] Preserving local seed collection "${doc.id}" (${(localFallback as any)[doc.id].length} items) because cloud collection is empty.`);
          (merged as any)[doc.id] = (localFallback as any)[doc.id];
        } else {
          (merged as any)[doc.id] = docData.items;
        }
      }
    });

    // Reassemble applications from root "applications" collection when sharded (>850 KB) or bkic_data/applications is empty
    if (applicationsAreSharded || !Array.isArray(merged.applications) || merged.applications.length === 0) {
      try {
        const appsSnap = await db.collection('applications').get();
        if (!appsSnap.empty) {
          const rootApps: any[] = [];
          appsSnap.forEach(aDoc => rootApps.push(aDoc.data()));
          rootApps.sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
          if (applicationsAreSharded || rootApps.length > (merged.applications?.length || 0)) {
            merged.applications = rootApps;
          }
        }
      } catch (aErr) {
        console.warn('[FirestoreSync] Could not read root applications collection:', aErr);
      }
    }

    // Fallback to root "users" collection only if bkic_data/users was missing/empty
    if (!Array.isArray(merged.users) || merged.users.length === 0) {
      try {
        const usersSnap = await db.collection('users').get();
        if (!usersSnap.empty) {
          const rootUsers: any[] = [];
          usersSnap.forEach(uDoc => {
            const uData = uDoc.data();
            if (uData && uData.id !== 'usr-admin' && uData.studentId !== 'ADMIN-DUT-2026') {
              rootUsers.push(uData);
            }
          });
          if (rootUsers.length > 0) {
            merged.users = rootUsers as any;
          }
        }
      } catch (uErr) {
        console.warn('[FirestoreSync] Could not read root users collection:', uErr);
      }
    }

    console.log(`[FirestoreSync] ✓ Successfully loaded and synced ${snapshot.size} collections from Cloud Firestore (users: ${merged.users?.length || 0}).`);
    return merged as DatabaseSchema;
  } catch (err) {
    console.error('[FirestoreSync] ⚠ Failed to load data from Cloud Firestore, using local data:', err);
    return localFallback;
  }
}

let syncTimeout: NodeJS.Timeout | null = null;
let pendingData: DatabaseSchema | null = null;
let isSyncing = false;

const MAX_FIRESTORE_DOC_BYTES = 850_000; // Safe margin under Firestore's hard 1 MiB (1,048,576 B) limit
const MAX_BATCH_OPS = 400; // Safe margin under Firestore's hard 500-op WriteBatch limit

type BatchOp =
  | { type: 'set'; ref: FirebaseFirestore.DocumentReference; data: any }
  | { type: 'delete'; ref: FirebaseFirestore.DocumentReference };

function trimArrayToByteLimit(items: any[], maxBytes: number): any[] {
  let result = items;
  while (result.length > 10 && Buffer.byteLength(JSON.stringify(result), 'utf8') > maxBytes) {
    result = result.slice(0, Math.floor(result.length * 0.75));
  }
  return result;
}

async function flushCloudSync(db: Firestore): Promise<void> {
  if (isSyncing) return;
  isSyncing = true;

  try {
    while (pendingData) {
      const currentData = pendingData;
      pendingData = null;

      try {
        const colRef = db.collection('bkic_data');
        const ops: BatchOp[] = [];
        const deferredOps: BatchOp[] = [];
        const keys = Object.keys(currentData) as (keyof DatabaseSchema)[];
        const nowISO = new Date().toISOString();

        for (const key of keys) {
          const docRef = colRef.doc(String(key));
          let payloadValue: any = currentData[key];

          // Automatically shard applications to root collection if combined array ever approaches 1 MiB.
          // Defer the sharded marker so all root applications/{id} docs are committed first.
          if (key === 'applications' && Array.isArray(payloadValue)) {
            const byteSize = Buffer.byteLength(JSON.stringify(payloadValue), 'utf8');
            if (byteSize > MAX_FIRESTORE_DOC_BYTES) {
              deferredOps.push({
                type: 'set',
                ref: docRef,
                data: { sharded: true, count: payloadValue.length, updatedAt: nowISO }
              });
              continue;
            }
          }

          // Defensive byte-size guard on log collections so a single oversized log doc never aborts syncing
          if (
            (key === 'auditLogs' || key === 'notifications' || key === 'exportLogs') &&
            Array.isArray(payloadValue) &&
            Buffer.byteLength(JSON.stringify(payloadValue), 'utf8') > MAX_FIRESTORE_DOC_BYTES
          ) {
            payloadValue = trimArrayToByteLimit(payloadValue, MAX_FIRESTORE_DOC_BYTES);
          }

          ops.push({
            type: 'set',
            ref: docRef,
            data: { items: payloadValue, updatedAt: nowISO }
          });
        }

        // Mirror each user into root "users" collection and prune deleted accounts
        if (Array.isArray(currentData.users)) {
          const activeUserIds = new Set<string>();
          for (const u of currentData.users) {
            if (u && u.id) {
              activeUserIds.add(u.id);
              ops.push({
                type: 'set',
                ref: db.collection('users').doc(u.id),
                data: JSON.parse(JSON.stringify(u))
              });
            }
          }
          try {
            const existingRootUsers = await db.collection('users').get();
            existingRootUsers.forEach(uDoc => {
              if (!activeUserIds.has(uDoc.id)) {
                ops.push({ type: 'delete', ref: uDoc.ref });
              }
            });
          } catch (pruneErr) {
            console.warn('[FirestoreSync] Could not prune stale root users docs:', pruneErr);
          }
        }

        // Mirror each recruitment application into root "applications" collection (eliminates 1 MiB scaling ceiling)
        if (Array.isArray(currentData.applications)) {
          const activeAppIds = new Set<string>();
          for (const app of currentData.applications) {
            if (app && app.id) {
              activeAppIds.add(app.id);
              ops.push({
                type: 'set',
                ref: db.collection('applications').doc(app.id),
                data: JSON.parse(JSON.stringify(app))
              });
            }
          }
          try {
            const existingRootApps = await db.collection('applications').get();
            existingRootApps.forEach(aDoc => {
              if (!activeAppIds.has(aDoc.id)) {
                ops.push({ type: 'delete', ref: aDoc.ref });
              }
            });
          } catch (pruneErr) {
            console.warn('[FirestoreSync] Could not prune stale root applications docs:', pruneErr);
          }
        }

        if (deferredOps.length > 0) {
          ops.push(...deferredOps);
        }

        // Commit in chunks of <= 400 operations (never exceeds Firestore's 500-op WriteBatch limit)
        for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
          const chunk = ops.slice(i, i + MAX_BATCH_OPS);
          const batch = db.batch();
          for (const op of chunk) {
            if (op.type === 'set') batch.set(op.ref, op.data);
            else batch.delete(op.ref);
          }
          await batch.commit();
        }

        console.log(`[FirestoreSync] ✓ Cloud Firestore updated successfully (${keys.length} sections, ${currentData.users?.length || 0} users, ${currentData.applications?.length || 0} applications synchronized).`);
      } catch (err) {
        console.error('[FirestoreSync] ⚠ Error committing batch update to Cloud Firestore:', err);
      }
    }
  } finally {
    isSyncing = false;
  }
}

/**
 * Save complete dataset to Cloud Firestore.
 * Uses chunked atomic batch commits with debounce + re-entrant sync queue to prevent race conditions or 1 MiB/500-op errors.
 */
export async function saveCloudData(data: DatabaseSchema): Promise<void> {
  const db = initFirestore();
  if (!db) return;

  pendingData = data;

  if (syncTimeout) {
    clearTimeout(syncTimeout);
  }

  syncTimeout = setTimeout(() => {
    syncTimeout = null;
    void flushCloudSync(db);
  }, 300);
}

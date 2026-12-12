import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Startup Firestore connectivity check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
void testConnection();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Blueprint boundary constants (synchronized with firebase-blueprint.json & firestore.rules)
const MAX_DISPLAY_NAME = 120;
const MAX_EMAIL = 254;
const MAX_PHOTO_URL = 500;
const MAX_CITY = 80;
const MAX_SEARCH_QUERY = 200;
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export type SearchCategory =
  | "all"
  | "news"
  | "videos"
  | "images"
  | "shopping"
  | "maps"
  | "nepal"
  | "facts";

const VALID_CATEGORIES = new Set<SearchCategory>([
  "all",
  "news",
  "videos",
  "images",
  "shopping",
  "maps",
  "nepal",
  "facts",
]);

export interface SyncedUserPreferences {
  lang: "en" | "ne";
  darkMode: boolean;
  selectedCity: string;
  highInfoMode: boolean;
  visibleSections: {
    today: boolean;
    intro: boolean;
    nepse: boolean;
    news: boolean;
    extra: boolean;
    services: boolean;
  };
}

export function sanitizeVisibleSections(
  sections: Record<string, boolean>
): SyncedUserPreferences["visibleSections"] {
  return {
    today: sections.today !== false,
    intro: sections.intro !== false,
    nepse: sections.nepse !== false,
    news: sections.news !== false,
    extra: sections.extra !== false,
    services: sections.services !== false,
  };
}

function sanitizePreferences(prefs: SyncedUserPreferences): SyncedUserPreferences {
  const cleanCity = (prefs.selectedCity || "Kathmandu")
    .trim()
    .slice(0, MAX_CITY) || "Kathmandu";
  return {
    lang: prefs.lang === "ne" ? "ne" : "en",
    darkMode: Boolean(prefs.darkMode),
    selectedCity: cleanCity,
    highInfoMode: Boolean(prefs.highInfoMode),
    visibleSections: sanitizeVisibleSections(prefs.visibleSections),
  };
}

function sanitizeCategory(category?: string): SearchCategory {
  if (category && VALID_CATEGORIES.has(category as SearchCategory)) {
    return category as SearchCategory;
  }
  return "all";
}

export function makeSearchDocId(queryText: string): string {
  const normalized = queryText.trim().toLowerCase().slice(0, MAX_SEARCH_QUERY);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < normalized.length; i++) {
    const c = normalized.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const id = `q_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
  return ID_REGEX.test(id) ? id.slice(0, 128) : "q_default";
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  const cleanName = fullName.trim().slice(0, MAX_DISPLAY_NAME) || "SearLok User";
  const cleanEmail = email.trim().slice(0, MAX_EMAIL);
  const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(result.user, { displayName: cleanName });
  try {
    await sendEmailVerification(result.user);
  } catch {
    // Non-fatal if verification email throttled
  }
  return result.user;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function resetPasswordByEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) throw new Error("No active user session.");
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export function subscribeToAuthState(
  cb: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function loadOrCreateUserProfile(
  user: User,
  localDefaults: SyncedUserPreferences
): Promise<{ preferences: SyncedUserPreferences; isNew: boolean }> {
  const uid = user.uid;
  const path = `users/${uid}`;
  if (!ID_REGEX.test(uid)) {
    throw new Error("Invalid user ID format");
  }

  const userRef = doc(db, "users", uid);
  const displayName = (
    user.displayName?.trim() ||
    user.email?.split("@")[0] ||
    "SearLok User"
  ).slice(0, MAX_DISPLAY_NAME);
  const email = (user.email?.trim() || "user@searlok.com").slice(0, MAX_EMAIL);
  const photoURL =
    user.photoURL && user.photoURL.trim().length <= MAX_PHOTO_URL
      ? user.photoURL.trim()
      : undefined;

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (existingSnap.exists()) {
    const data = existingSnap.data();
    const remotePrefs = sanitizePreferences({
      lang: data.lang === "ne" ? "ne" : "en",
      darkMode: Boolean(data.darkMode),
      selectedCity:
        typeof data.selectedCity === "string"
          ? data.selectedCity
          : localDefaults.selectedCity,
      highInfoMode: Boolean(data.highInfoMode),
      visibleSections:
        data.visibleSections && typeof data.visibleSections === "object"
          ? sanitizeVisibleSections(
              data.visibleSections as Record<string, boolean>
            )
          : localDefaults.visibleSections,
    });

    const needsIdentitySync =
      data.displayName !== displayName ||
      data.email !== email ||
      (photoURL || undefined) !== (data.photoURL || undefined);

    if (needsIdentitySync && user.emailVerified) {
      const identityPatch: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        identityPatch.photoURL = photoURL;
      }
      try {
        await updateDoc(userRef, identityPatch);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    return { preferences: remotePrefs, isNew: false };
  }

  const sanitizedDefaults = sanitizePreferences(localDefaults);
  const createPayload: Record<string, unknown> = {
    uid,
    displayName,
    email,
    ...sanitizedDefaults,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (photoURL) {
    createPayload.photoURL = photoURL;
  }

  try {
    await setDoc(userRef, createPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return { preferences: sanitizedDefaults, isNew: true };
}

export async function syncUserPreferences(
  uid: string,
  prefs: SyncedUserPreferences
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `users/${uid}`;
  const clean = sanitizePreferences(prefs);
  try {
    await updateDoc(doc(db, "users", uid), {
      lang: clean.lang,
      darkMode: clean.darkMode,
      selectedCity: clean.selectedCity,
      highInfoMode: clean.highInfoMode,
      visibleSections: clean.visibleSections,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserSearchHistory(uid: string): Promise<string[]> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
  const path = `users/${uid}/searches`;
  try {
    const q = query(
      collection(db, "users", uid, "searches"),
      where("userId", "==", uid),
      limit(25)
    );
    const snap = await getDocs(q);
    const rows = snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.updatedAt as Timestamp | undefined;
        return {
          query: typeof data.query === "string" ? data.query : "",
          updatedMs: ts && typeof ts.toMillis === "function" ? ts.toMillis() : 0,
        };
      })
      .filter((r) => r.query.length > 0)
      .sort((a, b) => b.updatedMs - a.updatedMs)
      .slice(0, 12);

    return rows.map((r) => r.query);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserSearch(
  uid: string,
  queryText: string,
  category?: string
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const cleanQuery = queryText.trim().slice(0, MAX_SEARCH_QUERY);
  if (!cleanQuery) return;

  const searchId = makeSearchDocId(cleanQuery);
  const path = `users/${uid}/searches/${searchId}`;
  const searchRef = doc(db, "users", uid, "searches", searchId);
  const cleanCat = sanitizeCategory(category);

  let existingSnap;
  try {
    existingSnap = await getDoc(searchRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (existingSnap.exists()) {
    try {
      await updateDoc(searchRef, {
        query: cleanQuery,
        category: cleanCat,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
    return;
  }

  try {
    await setDoc(searchRef, {
      userId: uid,
      query: cleanQuery,
      category: cleanCat,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function seedInitialSearches(
  uid: string,
  queries: string[]
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const limited = queries
    .map((q) => q.trim().slice(0, MAX_SEARCH_QUERY))
    .filter(Boolean)
    .slice(0, 8);
  if (limited.length === 0) return;

  const batch = writeBatch(db);
  const seenDocIds = new Set<string>();
  for (const qText of limited) {
    const searchId = makeSearchDocId(qText);
    if (seenDocIds.has(searchId)) continue;
    seenDocIds.add(searchId);
    const ref = doc(db, "users", uid, "searches", searchId);
    batch.set(ref, {
      userId: uid,
      query: qText,
      category: "all",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/searches`);
  }
}

export async function deleteUserSearch(
  uid: string,
  queryText: string
): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const cleanQuery = queryText.trim().slice(0, MAX_SEARCH_QUERY);
  if (!cleanQuery) return;
  const searchId = makeSearchDocId(cleanQuery);
  const path = `users/${uid}/searches/${searchId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "searches", searchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserSearchHistory(uid: string): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || !auth.currentUser.emailVerified) {
    return;
  }
  const path = `users/${uid}/searches`;
  try {
    const q = query(
      collection(db, "users", uid, "searches"),
      where("userId", "==", uid),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

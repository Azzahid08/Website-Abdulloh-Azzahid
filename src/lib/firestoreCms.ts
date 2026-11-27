import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_COVER_BY_CATEGORY,
  DEFAULT_PROFILE_DATA,
  OWNER_ADMIN_EMAIL,
  SEED_ARTICLES,
} from '../data/seedData';
import { generateExcerpt, generateSlug } from '../utils/articles';
import type {
  ArticleInput,
  ArticleItem,
  ArticleStatus,
  ContactMessageItem,
  ProfileData,
} from '../types/cms';

const PROFILE_COLLECTION = 'site_profile';
const PROFILE_DOC_ID = 'main';
const ARTICLES_COLLECTION = 'articles';
const MESSAGES_COLLECTION = 'contact_messages';
const ADMINS_COLLECTION = 'admins';

function clampString(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function toIsoDate(value: unknown): string | null {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return null;
}

function mapProfileDoc(data: DocumentData): ProfileData {
  return {
    fullName: typeof data.fullName === 'string' ? data.fullName : DEFAULT_PROFILE_DATA.fullName,
    roleTitle: typeof data.roleTitle === 'string' ? data.roleTitle : DEFAULT_PROFILE_DATA.roleTitle,
    heroHeadline:
      typeof data.heroHeadline === 'string' ? data.heroHeadline : DEFAULT_PROFILE_DATA.heroHeadline,
    heroSubheadline:
      typeof data.heroSubheadline === 'string'
        ? data.heroSubheadline
        : DEFAULT_PROFILE_DATA.heroSubheadline,
    shortBio: typeof data.shortBio === 'string' ? data.shortBio : DEFAULT_PROFILE_DATA.shortBio,
    fullBio: typeof data.fullBio === 'string' ? data.fullBio : DEFAULT_PROFILE_DATA.fullBio,
    portraitUrl:
      typeof data.portraitUrl === 'string' && data.portraitUrl.trim()
        ? data.portraitUrl
        : DEFAULT_PROFILE_DATA.portraitUrl,
    email: typeof data.email === 'string' ? data.email : DEFAULT_PROFILE_DATA.email,
    phone: typeof data.phone === 'string' ? data.phone : DEFAULT_PROFILE_DATA.phone,
    location: typeof data.location === 'string' ? data.location : DEFAULT_PROFILE_DATA.location,
    linkedinUrl:
      typeof data.linkedinUrl === 'string' ? data.linkedinUrl : DEFAULT_PROFILE_DATA.linkedinUrl,
    metrics: Array.isArray(data.metrics) ? data.metrics : DEFAULT_PROFILE_DATA.metrics,
    skills: Array.isArray(data.skills) ? data.skills : DEFAULT_PROFILE_DATA.skills,
    experiences: Array.isArray(data.experiences)
      ? data.experiences
      : DEFAULT_PROFILE_DATA.experiences,
  };
}

function mapArticleDoc(id: string, data: DocumentData): ArticleItem {
  return {
    id,
    title: String(data.title ?? ''),
    slug: String(data.slug ?? id),
    category: String(data.category ?? ''),
    publishedDate: String(data.publishedDate ?? ''),
    excerpt: String(data.excerpt ?? ''),
    content: String(data.content ?? ''),
    coverImage: String(data.coverImage ?? ''),
    status: (data.status === 'published' ? 'published' : 'draft') as ArticleStatus,
    authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

function mapMessageDoc(id: string, data: DocumentData): ContactMessageItem {
  return {
    id,
    senderName: String(data.senderName ?? ''),
    senderEmail: String(data.senderEmail ?? ''),
    company: String(data.company ?? ''),
    subject: String(data.subject ?? ''),
    message: String(data.message ?? ''),
    isRead: Boolean(data.isRead),
    createdAt: toIsoDate(data.createdAt),
  };
}

function buildProfilePayload(data: ProfileData) {
  return {
    fullName: clampString(data.fullName, 120),
    roleTitle: clampString(data.roleTitle, 160),
    heroHeadline: clampString(data.heroHeadline, 240),
    heroSubheadline: clampString(data.heroSubheadline, 500),
    shortBio: clampString(data.shortBio, 500),
    fullBio: clampString(data.fullBio, 5000),
    portraitUrl: clampString(data.portraitUrl || DEFAULT_PROFILE_DATA.portraitUrl, 500),
    email: clampString(data.email, 150),
    phone: clampString(data.phone, 60),
    location: clampString(data.location, 150),
    linkedinUrl: clampString(data.linkedinUrl, 300),
    metrics: (data.metrics || []).slice(0, 8).map((m) => ({
      value: clampString(m.value, 60),
      label: clampString(m.label, 120),
    })),
    skills: (data.skills || []).slice(0, 12).map((s) => ({
      number: clampString(s.number, 10),
      title: clampString(s.title, 120),
      description: clampString(s.description, 500),
      highlights: (s.highlights || []).slice(0, 8).map((h) => clampString(h, 80)),
    })),
    experiences: (data.experiences || []).slice(0, 20).map((e) => ({
      period: clampString(e.period, 60),
      role: clampString(e.role, 120),
      company: clampString(e.company, 120),
      location: clampString(e.location, 100),
      summary: clampString(e.summary, 600),
    })),
    updatedAt: serverTimestamp(),
  };
}

export async function isAuthorizedAdmin(
  uid: string,
  email: string | null,
  emailVerified: boolean,
): Promise<boolean> {
  if (!emailVerified) {
    return false;
  }
  if (email && email.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const adminPath = `${ADMINS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

let seedPromise: Promise<void> | null = null;

export async function ensureFirestoreSeeded(authorUid: string): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }
  seedPromise = (async () => {
    const profilePath = `${PROFILE_COLLECTION}/${PROFILE_DOC_ID}`;
    try {
      const profileRef = doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID);
      const profileSnap = await getDoc(profileRef);
      if (!profileSnap.exists()) {
        await setDoc(profileRef, buildProfilePayload(DEFAULT_PROFILE_DATA));

        const existingArticles = await getDocs(collection(db, ARTICLES_COLLECTION));
        if (existingArticles.empty) {
          for (const seed of SEED_ARTICLES) {
            const artRef = doc(db, ARTICLES_COLLECTION, seed.slug);
            await setDoc(artRef, {
              title: clampString(seed.title, 200),
              slug: clampString(seed.slug, 128),
              category: clampString(seed.category, 80),
              publishedDate: clampString(seed.publishedDate, 10),
              excerpt: clampString(seed.excerpt, 400),
              content: clampString(seed.content, 50000),
              coverImage: clampString(seed.coverImage, 500),
              status: seed.status,
              authorUid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
    } catch (error) {
      seedPromise = null;
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  })();
  return seedPromise;
}

export async function fetchPublicData(): Promise<{
  profile: ProfileData;
  articles: ArticleItem[];
}> {
  const profilePath = `${PROFILE_COLLECTION}/${PROFILE_DOC_ID}`;
  let profileExists = false;
  let profile: ProfileData = DEFAULT_PROFILE_DATA;

  try {
    const profileSnap = await getDoc(doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID));
    if (profileSnap.exists()) {
      profileExists = true;
      profile = mapProfileDoc(profileSnap.data());
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  let articles: ArticleItem[] = [];
  try {
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
    );
    const snap = await getDocs(q);
    articles = snap.docs
      .map((d) => mapArticleDoc(d.id, d.data()))
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || b.id.localeCompare(a.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ARTICLES_COLLECTION);
  }

  if (!profileExists && articles.length === 0) {
    articles = SEED_ARTICLES.filter((item) => item.status === 'published');
  }

  return { profile, articles };
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const cleanSlug = clampString(slug, 128);
  if (!cleanSlug || !/^[a-zA-Z0-9_-]+$/.test(cleanSlug)) {
    return null;
  }

  const directPath = `${ARTICLES_COLLECTION}/${cleanSlug}`;
  try {
    const directSnap = await getDoc(doc(db, ARTICLES_COLLECTION, cleanSlug));
    if (directSnap.exists()) {
      const mapped = mapArticleDoc(directSnap.id, directSnap.data());
      return mapped.status === 'published' ? mapped : null;
    }
  } catch (error) {
    // If direct doc exists as draft or failed permission, treat as not found publicly
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, directPath);
  }

  try {
    const q = query(
      collection(db, ARTICLES_COLLECTION),
      where('status', '==', 'published'),
      where('slug', '==', cleanSlug),
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      return mapArticleDoc(snap.docs[0].id, snap.docs[0].data());
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ARTICLES_COLLECTION);
  }

  // Fallback to seed articles only if site_profile/main has not been seeded yet
  try {
    const profileSnap = await getDoc(doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID));
    if (!profileSnap.exists()) {
      const seedMatch = SEED_ARTICLES.find(
        (item) => item.slug === cleanSlug && item.status === 'published',
      );
      return seedMatch || null;
    }
  } catch {
    // ignore fallback check errors
  }

  return null;
}

export async function submitContactMessage(input: {
  senderName: string;
  senderEmail: string;
  company?: string;
  subject: string;
  message: string;
}): Promise<void> {
  const newDocRef = doc(collection(db, MESSAGES_COLLECTION));
  const targetPath = `${MESSAGES_COLLECTION}/${newDocRef.id}`;
  try {
    await setDoc(newDocRef, {
      senderName: clampString(input.senderName, 120),
      senderEmail: clampString(input.senderEmail, 150),
      company: clampString(input.company, 150),
      subject: clampString(input.subject, 180),
      message: clampString(input.message, 4000),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, targetPath);
  }
}

export async function fetchAllArticlesAdmin(): Promise<ArticleItem[]> {
  try {
    const snap = await getDocs(collection(db, ARTICLES_COLLECTION));
    return snap.docs
      .map((d) => mapArticleDoc(d.id, d.data()))
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || b.id.localeCompare(a.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ARTICLES_COLLECTION);
  }
}

function resolveUniqueSlugFromList(
  baseTitle: string,
  existingArticles: ArticleItem[],
  excludeId?: string,
): string {
  const base = generateSlug(baseTitle).slice(0, 118);
  let candidate = base;
  let counter = 2;
  const usedSlugs = new Set(
    existingArticles
      .filter((a) => !excludeId || a.id !== excludeId)
      .map((a) => a.slug),
  );

  while (usedSlugs.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export async function saveArticleAdmin(
  input: ArticleInput,
  authorUid: string,
  existingArticles: ArticleItem[],
  existingArticle?: ArticleItem | null,
): Promise<void> {
  const slug = resolveUniqueSlugFromList(input.title, existingArticles, existingArticle?.id);
  const excerpt = clampString(
    input.excerpt && input.excerpt.trim().length > 0
      ? input.excerpt
      : generateExcerpt(input.content),
    400,
  );
  const coverImage = clampString(
    input.coverImage && input.coverImage.trim().length > 0
      ? input.coverImage
      : existingArticle?.coverImage ||
          DEFAULT_COVER_BY_CATEGORY[input.category] ||
          '/src/assets/images/article_marketing_strategy_1794810742504.jpg',
    500,
  );

  if (existingArticle) {
    const targetPath = `${ARTICLES_COLLECTION}/${existingArticle.id}`;
    try {
      await updateDoc(doc(db, ARTICLES_COLLECTION, existingArticle.id), {
        title: clampString(input.title, 200),
        slug,
        category: clampString(input.category, 80),
        publishedDate: clampString(input.publishedDate, 10),
        excerpt,
        content: clampString(input.content, 50000),
        coverImage,
        status: input.status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, targetPath);
    }
    return;
  }

  const newDocId = slug;
  const targetPath = `${ARTICLES_COLLECTION}/${newDocId}`;
  try {
    await setDoc(doc(db, ARTICLES_COLLECTION, newDocId), {
      title: clampString(input.title, 200),
      slug,
      category: clampString(input.category, 80),
      publishedDate: clampString(input.publishedDate, 10),
      excerpt,
      content: clampString(input.content, 50000),
      coverImage,
      status: input.status,
      authorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, targetPath);
  }
}

export async function deleteArticleAdmin(articleId: string): Promise<void> {
  const targetPath = `${ARTICLES_COLLECTION}/${articleId}`;
  try {
    await deleteDoc(doc(db, ARTICLES_COLLECTION, articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, targetPath);
  }
}

export async function updateProfileAdmin(data: ProfileData): Promise<ProfileData> {
  const targetPath = `${PROFILE_COLLECTION}/${PROFILE_DOC_ID}`;
  const payload = buildProfilePayload(data);
  try {
    await setDoc(doc(db, PROFILE_COLLECTION, PROFILE_DOC_ID), payload);
    return mapProfileDoc(payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, targetPath);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessageItem[]> {
  try {
    const snap = await getDocs(collection(db, MESSAGES_COLLECTION));
    return snap.docs
      .map((d) => mapMessageDoc(d.id, d.data()))
      .sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA || b.id.localeCompare(a.id);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, MESSAGES_COLLECTION);
  }
}

export async function toggleContactMessageReadAdmin(
  messageId: string,
  isRead: boolean,
): Promise<void> {
  const targetPath = `${MESSAGES_COLLECTION}/${messageId}`;
  try {
    await updateDoc(doc(db, MESSAGES_COLLECTION, messageId), {
      isRead,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, targetPath);
  }
}

export async function deleteContactMessageAdmin(messageId: string): Promise<void> {
  const targetPath = `${MESSAGES_COLLECTION}/${messageId}`;
  try {
    await deleteDoc(doc(db, MESSAGES_COLLECTION, messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, targetPath);
  }
}

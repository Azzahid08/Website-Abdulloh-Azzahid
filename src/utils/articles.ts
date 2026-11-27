import type { ArticleInput, ArticleItem, ProfileData } from '../types/cms';

export interface InlineToken {
  type: 'text' | 'bold' | 'italic';
  text: string;
}

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'quote'; tokens: InlineToken[] }
  | { type: 'list'; items: InlineToken[][] }
  | { type: 'paragraph'; tokens: InlineToken[] };

export function generateSlug(title: string): string {
  const normalized = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'artikel';
}

export function estimateReadingTimeMinutes(content: string): number {
  const words = content
    .replace(/[#>*`_-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    return dateStr;
  }
  const year = match[1];
  const monthIdx = parseInt(match[2], 10) - 1;
  const day = parseInt(match[3], 10);
  const monthName = INDONESIAN_MONTHS[monthIdx];
  if (!monthName || day < 1 || day > 31) {
    return dateStr;
  }
  return `${day} ${monthName} ${year}`;
}

export function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateExcerpt(content: string, maxLength = 165): string {
  const plain = stripMarkdownSyntax(content);
  if (plain.length <= maxLength) {
    return plain;
  }
  const sliced = plain.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 60 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export function tokenizeInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', text: raw.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', text: text.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', text }];
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: InlineToken[][] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      const joined = paragraphLines.join(' ').trim();
      if (joined) {
        blocks.push({ type: 'paragraph', tokens: tokenizeInline(joined) });
      }
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
      continue;
    }

    if (line.startsWith('# ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h2', text: line.slice(2).trim() });
      continue;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'quote', tokens: tokenizeInline(line.slice(2).trim()) });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      listItems.push(tokenizeInline(line.replace(/^[-*]\s+/, '').trim()));
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

export function filterArticles(
  articles: ArticleItem[],
  options: { category?: string; search?: string; status?: string },
): ArticleItem[] {
  const categoryFilter = (options.category || '').trim();
  const statusFilter = (options.status || '').trim();
  const searchFilter = (options.search || '').trim().toLowerCase();

  return articles
    .filter((article) => {
      if (statusFilter && statusFilter !== 'all' && article.status !== statusFilter) {
        return false;
      }
      if (categoryFilter && categoryFilter !== 'Semua' && article.category !== categoryFilter) {
        return false;
      }
      if (searchFilter) {
        const haystack = `${article.title} ${article.category} ${article.excerpt} ${article.content}`.toLowerCase();
        if (!haystack.includes(searchFilter)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || b.id.localeCompare(a.id));
}

export function validateArticleInput(input: Partial<ArticleInput>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const title = (input.title || '').trim();
  const category = (input.category || '').trim();
  const publishedDate = (input.publishedDate || '').trim();
  const excerpt = (input.excerpt || '').trim();
  const content = (input.content || '').trim();
  const coverImage = (input.coverImage || '').trim();

  if (title.length < 4 || title.length > 200) {
    errors.title = 'Judul tulisan harus antara 4 hingga 200 karakter.';
  }
  if (category.length < 2 || category.length > 80) {
    errors.category = 'Kategori wajib diisi (2 hingga 80 karakter).';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedDate)) {
    errors.publishedDate = 'Tanggal publikasi harus menggunakan format YYYY-MM-DD.';
  }
  if (excerpt.length > 400) {
    errors.excerpt = 'Ringkasan singkat maksimal 400 karakter.';
  }
  if (content.length < 20 || content.length > 50000) {
    errors.content = 'Isi artikel harus antara 20 hingga 50.000 karakter.';
  }
  if (coverImage.length > 500) {
    errors.coverImage = 'URL gambar sampul maksimal 500 karakter.';
  }
  if (input.status !== 'draft' && input.status !== 'published') {
    errors.status = 'Status tulisan harus draft atau published.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProfileInput(input: Partial<ProfileData>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const fullName = (input.fullName || '').trim();
  const roleTitle = (input.roleTitle || '').trim();
  const heroHeadline = (input.heroHeadline || '').trim();
  const shortBio = (input.shortBio || '').trim();
  const email = (input.email || '').trim();

  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Nama lengkap wajib diisi (2 hingga 120 karakter).';
  }
  if (roleTitle.length < 3 || roleTitle.length > 160) {
    errors.roleTitle = 'Peran atau gelar profesional wajib diisi (3 hingga 160 karakter).';
  }
  if (heroHeadline.length < 8 || heroHeadline.length > 240) {
    errors.heroHeadline = 'Judul utama halaman depan harus 8 hingga 240 karakter.';
  }
  if (shortBio.length < 15 || shortBio.length > 500) {
    errors.shortBio = 'Ringkasan bio harus 15 hingga 500 karakter.';
  }
  if (email.length < 5 || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Alamat email kontak tidak valid.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  estimateReadingTimeMinutes,
  filterArticles,
  formatIndonesianDate,
  generateExcerpt,
  generateSlug,
  parseArticleBlocks,
  validateArticleInput,
  validateProfileInput,
} from './articles';
import { DEFAULT_ADMIN_PATH, isPrivateAdminRoute, normalizeAdminPath } from './routes';
import type { ArticleItem } from '../types/cms';

test('generateSlug creates clean URL-friendly slugs', () => {
  assert.equal(
    generateSlug('Strategi Marketing Islam: Membangun Kepercayaan Jangka Panjang!'),
    'strategi-marketing-islam-membangun-kepercayaan-jangka-panjang',
  );
  assert.equal(generateSlug('   ---   '), 'artikel');
});

test('formatIndonesianDate formats ISO dates in Bahasa Indonesia', () => {
  assert.equal(formatIndonesianDate('2026-11-15'), '15 November 2026');
  assert.equal(formatIndonesianDate('2026-01-04'), '4 Januari 2026');
  assert.equal(formatIndonesianDate('invalid-date'), 'invalid-date');
});

test('estimateReadingTimeMinutes returns at least 1 minute and scales by word count', () => {
  assert.equal(estimateReadingTimeMinutes('Singkat saja.'), 1);
  const longText = new Array(450).fill('strategi').join(' ');
  assert.equal(estimateReadingTimeMinutes(longText), 3);
});

test('generateExcerpt strips markdown syntax and truncates cleanly', () => {
  const md = '## Pendahuluan\n\n**Marketing Islam** bukan sekadar label, melainkan *komitmen etika* dalam membangun relasi dagang yang berkelanjutan.';
  const excerpt = generateExcerpt(md, 70);
  assert.ok(!excerpt.includes('**'));
  assert.ok(!excerpt.includes('##'));
  assert.ok(excerpt.endsWith('...'));
});

test('parseArticleBlocks parses headings, quotes, lists, and inline bold/italic', () => {
  const md = [
    '## Pilar Utama',
    '',
    'Negosiasi yang **sehat** menjaga *margin* jangka panjang.',
    '',
    '> Kepercayaan adalah modal yang tidak bisa dibeli iklan.',
    '',
    '- Poin pertama',
    '- Poin kedua',
  ].join('\n');

  const blocks = parseArticleBlocks(md);
  assert.equal(blocks.length, 4);
  assert.deepEqual(blocks[0], { type: 'h2', text: 'Pilar Utama' });
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'quote');
  assert.equal(blocks[3].type, 'list');
});

test('filterArticles filters by category, status, and search query sorted newest first', () => {
  const sample: ArticleItem[] = [
    {
      id: 'art-1',
      title: 'Strategi B2B Awal',
      slug: 'strategi-b2b-awal',
      category: 'Strategi Marketing',
      publishedDate: '2026-09-01',
      excerpt: 'Ringkasan B2B',
      content: 'Konten B2B lengkap untuk pengujian filter.',
      coverImage: '/img1.jpg',
      status: 'published',
    },
    {
      id: 'art-2',
      title: 'Etika Marketing Islam',
      slug: 'etika-marketing-islam',
      category: 'Marketing Islam',
      publishedDate: '2026-10-12',
      excerpt: 'Etika dagang syariah',
      content: 'Konten shiddiq dan amanah dalam niaga modern.',
      coverImage: '/img2.jpg',
      status: 'published',
    },
    {
      id: 'art-3',
      title: 'Catatan Draf Internal',
      slug: 'catatan-draf-internal',
      category: 'Marketing Islam',
      publishedDate: '2026-11-01',
      excerpt: 'Masih draf',
      content: 'Konten draf yang belum dipublikasikan.',
      coverImage: '/img3.jpg',
      status: 'draft',
    },
  ];

  const publishedIslamic = filterArticles(sample, {
    category: 'Marketing Islam',
    status: 'published',
  });
  assert.equal(publishedIslamic.length, 1);
  assert.equal(publishedIslamic[0].id, 'art-2');

  const searchResults = filterArticles(sample, { search: 'shiddiq' });
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].id, 'art-2');
});

test('validateArticleInput and validateProfileInput reject invalid inputs', () => {
  const badArticle = validateArticleInput({
    title: 'Hi',
    category: '',
    publishedDate: '15-11-2026',
    content: 'Too short',
    status: 'draft',
  });
  assert.equal(badArticle.valid, false);
  assert.ok(badArticle.errors.title);
  assert.ok(badArticle.errors.publishedDate);
  assert.ok(badArticle.errors.content);

  const badProfile = validateProfileInput({
    fullName: '',
    email: 'not-an-email',
  });
  assert.equal(badProfile.valid, false);
  assert.ok(badProfile.errors.fullName);
  assert.ok(badProfile.errors.email);
});

test('isPrivateAdminRoute matches only the configured private path and rejects /admin', () => {
  assert.equal(normalizeAdminPath(undefined), DEFAULT_ADMIN_PATH);
  assert.equal(normalizeAdminPath('secret-panel/'), '/secret-panel');
  assert.equal(isPrivateAdminRoute(DEFAULT_ADMIN_PATH), true);
  assert.equal(isPrivateAdminRoute(`${DEFAULT_ADMIN_PATH}/`), true);
  assert.equal(isPrivateAdminRoute('/admin'), false);
  assert.equal(isPrivateAdminRoute('/'), false);
  assert.equal(isPrivateAdminRoute('/tulisan'), false);
});


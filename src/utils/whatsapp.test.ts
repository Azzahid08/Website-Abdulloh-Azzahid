import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  formatContactFormWhatsAppMessage,
  normalizeWhatsAppNumber,
} from './whatsapp';

test('normalizeWhatsAppNumber normalizes Indonesian local and international formats', () => {
  assert.equal(normalizeWhatsAppNumber('0812-8490-3310'), '6281284903310');
  assert.equal(normalizeWhatsAppNumber('+62 812-8490-3310'), '6281284903310');
  assert.equal(normalizeWhatsAppNumber('6281284903310'), '6281284903310');
  assert.equal(normalizeWhatsAppNumber('0062 812 8490 3310'), '6281284903310');
  assert.equal(normalizeWhatsAppNumber(''), '');
  assert.equal(normalizeWhatsAppNumber('12345'), '');
  assert.equal(normalizeWhatsAppNumber(undefined), '');
});

test('buildWhatsAppUrl builds encoded wa.me URLs and rejects invalid phones', () => {
  assert.equal(buildWhatsAppUrl('+62 812-8490-3310'), 'https://wa.me/6281284903310');
  assert.equal(
    buildWhatsAppUrl('0812-8490-3310', 'Halo Abdulloh Azzahid'),
    'https://wa.me/6281284903310?text=Halo%20Abdulloh%20Azzahid',
  );
  assert.equal(buildWhatsAppUrl('invalid', 'Halo'), '');
});

test('formatContactFormWhatsAppMessage formats all fields cleanly and omits empty company', () => {
  const withCompany = formatContactFormWhatsAppMessage({
    senderName: 'Budi Santoso',
    senderEmail: 'budi@contoh.co.id',
    company: 'PT Sinar Niaga',
    subject: 'Kemitraan Distribusi',
    message: 'Kami ingin menjadwalkan diskusi kerja sama distribusi.',
  });
  assert.ok(withCompany.includes('Nama: Budi Santoso'));
  assert.ok(withCompany.includes('Email: budi@contoh.co.id'));
  assert.ok(withCompany.includes('Perusahaan/Instansi: PT Sinar Niaga'));
  assert.ok(withCompany.includes('Topik: Kemitraan Distribusi'));
  assert.ok(withCompany.includes('Kami ingin menjadwalkan diskusi kerja sama distribusi.'));

  const withoutCompany = formatContactFormWhatsAppMessage({
    senderName: 'Siti Aminah',
    senderEmail: 'siti@contoh.co.id',
    company: '   ',
    subject: 'Konsultasi Marketing',
    message: 'Mohon info jadwal konsultasi strategi pemasaran.',
  });
  assert.ok(!withoutCompany.includes('Perusahaan/Instansi:'));
});

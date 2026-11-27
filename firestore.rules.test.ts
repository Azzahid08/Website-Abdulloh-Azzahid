import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesSource = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules enforces global default-deny safety net and rules_version 2', () => {
  assert.match(rulesSource, /rules_version\s*=\s*'2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('every collection in firebase-blueprint.json has an explicit match block in firestore.rules', () => {
  const paths = Object.keys(blueprint.firestore);
  for (const collectionPath of paths) {
    assert.ok(
      rulesSource.includes(`match ${collectionPath}`),
      `Missing match block for ${collectionPath}`,
    );
  }
});

test('Dirty Dozen security assertions are enforced in firestore.rules', () => {
  // 1. Draft isolation on articles list/get
  assert.match(rulesSource, /allow list:\s*if existing\(\)\.status == 'published' \|\| isBootstrappedAdmin\(\);/);

  // 2. PII isolation on contact_messages (no public read/list)
  assert.match(rulesSource, /match \/contact_messages\/\{messageId\}[\s\S]*allow get:\s*if isVerifiedUser\(\)/);
  assert.match(rulesSource, /match \/contact_messages\/\{messageId\}[\s\S]*allow list:\s*if isBootstrappedAdmin\(\);/);

  // 3. No self-assigned admin escalation
  assert.match(rulesSource, /match \/admins\/\{adminUid\}[\s\S]*allow create:\s*if isBootstrappedAdmin\(\)/);

  // 4. Email verification required (blocks email spoofing)
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);

  // 5 & 6. Strict keys + unread creation on contact_messages
  assert.match(rulesSource, /isValidContactMessage\(incoming\(\)\)\s*&& incoming\(\)\.isRead == false\s*&& incoming\(\)\.createdAt == request\.time/);

  // 7 & 10. Strict server timestamps + immutable createdAt/authorUid
  assert.match(rulesSource, /incoming\(\)\.authorUid == existing\(\)\.authorUid/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesSource, /incoming\(\)\.updatedAt == request\.time/);

  // 8. Path variable hardening
  assert.match(rulesSource, /function isValidId\(id\)[\s\S]*id\.size\(\) <= 128/);

  // 9. Bounded list & string size checks
  assert.match(rulesSource, /isBoundedMapList\(data\.metrics, 8\)/);
  assert.match(rulesSource, /data\.message\.size\(\) <= 4000/);

  // 11 & 12. Author UID matches auth.uid on create and profile updates require isAdmin()
  assert.match(rulesSource, /incoming\(\)\.authorUid == request\.auth\.uid/);
  assert.match(rulesSource, /match \/site_profile\/\{profileId\}[\s\S]*isValidProfile\(incoming\(\)\)[\s\S]*isAdmin\(\)/);
});

test('no allow list block uses get() or exists() lookups', () => {
  const listMatches = rulesSource.match(/allow list:[^;]+;/g) || [];
  assert.ok(listMatches.length >= 4);
  for (const rule of listMatches) {
    assert.ok(!rule.includes('get('), `Forbidden get() in allow list: ${rule}`);
    assert.ok(!rule.includes('exists('), `Forbidden exists() in allow list: ${rule}`);
  }
});

import { Timestamp } from 'firebase/firestore';
import { Asset } from 'expo-asset';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { placeService } from '../services/placeService';
import { memoryService } from '../services/memoryService';
import { predictionService } from '../services/predictionService';
import { storageService } from '../services/storageService';
import { Profile } from '../types/models';

// The single source of truth for the lapshapp friend group. Add a new entry
// each time the owner shares a friend's details. The runtime seed function
// dedupes by `name`, so re-running after every addition is safe and only
// creates the missing rows.
type SeedProfile = Omit<Profile, 'id' | 'createdBy' | 'updatedAt' | 'claimedByUid' | 'avatarUrl'>;

// Bundled avatars keyed by friend name. require() returns a numeric module ID
// at build time; expo-asset resolves it to a localUri we can hand to the
// storage uploader. Add a row here when adding a friend whose photo lives in
// src/assets/.
const FRIEND_AVATARS: Record<string, number> = {
  'אופיר מנדה': require('../assets/ofir.png'),
};

const FRIENDS: SeedProfile[] = [
  {
    name: 'אופיר מנדה',
    birthday: '14 באוקטובר',
    addresses: [
      { label: 'אמא', street: 'הרברט סימון 16, דירה 2 (קומת קרקע)', buildingCode: 'מפתח 3316' },
      { label: 'אבא', street: 'גרטרוד עליון 36, דירה 7 (קומה 1)', buildingCode: 'פעמון 1369 פעמון' },
    ],
    foodsDisliked: [],
  },
];

/**
 * Seed the database with sample content. Safe to call from a hidden admin
 * button or from a one-off Node script. The caller MUST be signed in (the
 * security rules require an approved user). Idempotency is your job — running
 * this twice will create duplicate rows.
 *
 * Example usage from any screen for a one-off:
 *   await seedAll();
 */
export async function seedAll() {
  const me = authService.current();
  if (!me) throw new Error('Sign in before seeding.');
  const uid = me.uid;

  await Promise.all([
    seedProfiles(uid),
    seedPlaces(uid),
    seedMemories(uid),
    seedCurrentYearPrediction(uid),
  ]);
}

export type SeedResult = { created: number; avatarsRefreshed: number };

/**
 * Sync the FRIENDS list above to Firestore. Idempotent on two axes:
 *   - Profile creation: skipped if a doc with the same `name` already exists.
 *   - Avatar upload: ALSO runs for an existing profile if its `avatarUrl` is
 *     missing but FRIEND_AVATARS has a bundled image for that name. This
 *     repairs partial seed runs where the doc was created but the storage
 *     upload didn't land (e.g. older builds before the upload pipeline was
 *     wired up).
 *
 * The avatar lifecycle for a freshly-created friend is two-phase: create the
 * doc to mint a profile id, then upload the bundled image at
 * profiles/{id}/avatar.png and patch the doc with the resulting download URL.
 * We do this serially per friend so a half-uploaded avatar never gets paired
 * with the wrong profile.
 */
export async function seedProfiles(createdBy: string): Promise<SeedResult> {
  if (FRIENDS.length === 0) return { created: 0, avatarsRefreshed: 0 };

  const existing = await profileService.getAll();
  const existingByName = new Map(existing.map((p) => [p.name, p]));

  let created = 0;
  let avatarsRefreshed = 0;

  for (const friend of FRIENDS) {
    const existingProfile = existingByName.get(friend.name);
    const hasBundledAvatar = FRIEND_AVATARS[friend.name] !== undefined;

    let id = existingProfile?.id;
    if (!id) {
      id = await profileService.create({ ...friend, createdBy });
      created++;
    }

    const needsAvatar = hasBundledAvatar && !existingProfile?.avatarUrl;
    if (needsAvatar) {
      const avatarUrl = await uploadSeedAvatar(friend.name, id);
      if (avatarUrl) {
        await profileService.update(id, { avatarUrl });
        avatarsRefreshed++;
      }
    }
  }

  return { created, avatarsRefreshed };
}

async function uploadSeedAvatar(name: string, profileId: string): Promise<string | null> {
  const moduleId = FRIEND_AVATARS[name];
  // No bundled avatar registered for this friend → that's fine, skip silently.
  // (Initials-placeholder will show in the UI until someone uploads later.)
  if (!moduleId) return null;

  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const localUri = asset.localUri ?? asset.uri;
  // Throw rather than return null here: we KNOW we have a bundled avatar
  // for this friend, so an empty URI is a real bug worth surfacing.
  if (!localUri) {
    throw new Error(`לא הצלחתי לטעון את התמונה של ${name} מה-bundle (אין URI).`);
  }

  const path = storageService.pathFor.profile(profileId, 'avatar.png');
  return storageService.uploadImage(path, localUri);
}

export async function seedPlaces(createdBy: string) {
  await placeService.create({
    name: "בית המאצ'ה הקטן",
    locationName: "רח' רוטשילד 14, תל אביב",
    googleMapsUrl: 'https://maps.google.com/?q=Rothschild+14+Tel+Aviv',
    rating: 5,
    visitedBy: [createdBy],
    comment: "אובססיבית לחלוטין למאצ'ה תות שלהם. ישבנו ליד החלון שלוש שעות ופשוט דיברנו.",
    tags: ['would_go_again', 'favorite'],
    createdBy,
  });
  await placeService.create({
    name: 'דיינר חצות',
    locationName: 'יפו העתיקה',
    rating: 3,
    visitedBy: [createdBy],
    comment: 'האסתטיקה מהממת אבל היה רועש להחריד. שמחה שצילמנו, אבל לא נמהר לחזור.',
    tags: ['never_again'],
    createdBy,
  });
  await placeService.create({
    name: 'הגנים הבוטניים מערב',
    locationName: 'ירושלים',
    rating: 5,
    visitedBy: [createdBy],
    comment: 'מקום הפיקניק האהוב עלינו. שכבנו מתחת לעץ האלון ציירנו וקראנו.',
    tags: ['would_go_again'],
    createdBy,
  });
}

export async function seedMemories(createdBy: string) {
  await memoryService.create({
    title: 'אחר הצהריים שטוף שמש בפארק',
    date: '2023-08-12',
    description:
      'יום מושלם מלא בצחוק, כריכים ומרדף אחרי פרפרים. שכבנו על השמיכה המשובצת עד שקיעת החמה.',
    attendees: [createdBy],
    imageUrls: [],
    createdBy,
  });
  await memoryService.create({
    title: 'שלג ראשון',
    date: '2023-12-04',
    description:
      'להתעורר לעולם לבן טהור. שתינו שוקו חם ליד החלון וצפינו בפתיתי השלג רוקדים.',
    attendees: [createdBy],
    imageUrls: [],
    createdBy,
  });
  await memoryService.create({
    title: 'בקרי יום ראשון שקטים',
    date: '2024-03-15',
    description:
      'לפעמים הזיכרונות הכי טובים הם אלו שבהם שום דבר לא קורה. רק צליל הגשם וקפה טרי.',
    attendees: [createdBy],
    imageUrls: [],
    createdBy,
  });
}

export async function seedCurrentYearPrediction(createdBy: string) {
  const year = new Date().getFullYear();
  await predictionService.create({
    year,
    title: `תחזיות ${year}`,
    questions: [
      {
        questionText: 'מי תתחתן ראשונה?',
        answers: [{ userId: createdBy, answer: 'אלנה' }],
      },
      {
        questionText: 'מי הכי סביר שיעבור לחווה?',
        answers: [{ userId: createdBy, answer: 'קלואי' }],
      },
    ],
    goals: [
      { userId: createdBy, goalText: 'לרוץ 5 ק"מ ברצף', completed: false },
    ],
    revealDate: Timestamp.fromDate(new Date(year, 11, 31)),
    isLocked: false,
  });
}

import { Timestamp } from 'firebase/firestore';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { placeService } from '../services/placeService';
import { memoryService } from '../services/memoryService';
import { predictionService } from '../services/predictionService';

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

export async function seedProfiles(createdBy: string) {
  await profileService.create({
    name: "לילי צ'ן",
    motto: 'תמיד מחפשת את המאפה המושלם.',
    address: "רח' מייפל 124, דירה 302",
    buildingCode: '4921',
    foodsDisliked: ['כוסברה', 'ליקריץ שחור', 'פטריות'],
    birthday: '12 באוקטובר',
    favoriteCoffee: 'מאצ׳ה לאטה עם חלב שיבולת שועל',
    notes: '',
    createdBy,
  });
  await profileService.create({
    name: "מרקוס ת'ורן",
    motto: 'צמחים > אנשים.',
    address: "דרך ווילו 88, דירה 2B",
    foodsDisliked: ['זיתים', 'גבינה כחולה'],
    birthday: '4 במרץ',
    favoriteCoffee: 'אספרסו כפול',
    notes: 'הקודן שבור, תתקשרו אליו.',
    createdBy,
  });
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

import { Timestamp } from 'firebase/firestore';

export type UserRole = 'member' | 'admin';

export interface AppUser {
  uid: string;
  displayName: string;
  email: string;
  profileImageUrl?: string;
  role: UserRole;
  createdAt: Timestamp;
}

export interface Profile {
  id: string;
  name: string;
  avatarUrl?: string;
  motto?: string;
  address?: string;
  buildingCode?: string;
  foodsDisliked: string[];
  birthday?: string; // ISO date or freeform "12 באוקטובר"
  favoriteCoffee?: string;
  notes?: string;
  createdBy: string; // uid
  updatedAt: Timestamp;
}

export type PlaceTag = 'would_go_again' | 'never_again' | 'favorite' | string;

export interface Place {
  id: string;
  name: string;
  locationName: string;
  googleMapsUrl?: string;
  imageUrl?: string;
  rating: number; // 1..5
  visitedBy: string[]; // uids
  comment?: string;
  tags: PlaceTag[];
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Memory {
  id: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  description?: string;
  attendees: string[]; // uids
  imageUrls: string[];
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PredictionAnswer {
  userId: string;
  answer: string;
}

export interface PredictionQuestion {
  questionText: string;
  answers: PredictionAnswer[];
}

export interface PredictionGoal {
  userId: string;
  goalText: string;
  completed: boolean;
}

export interface Prediction {
  id: string;
  year: number;
  title: string;
  questions: PredictionQuestion[];
  goals: PredictionGoal[];
  revealDate?: Timestamp;
  isLocked: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Inputs for create/update — server-managed fields are stripped.
export type CreateInput<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateInput<T> = Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>>;

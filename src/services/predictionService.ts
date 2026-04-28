import { orderBy } from 'firebase/firestore';
import { createCrud } from './firestoreCrud';
import { Prediction, PredictionAnswer, PredictionGoal, PredictionQuestion } from '../types/models';

const crud = createCrud<Prediction>('predictions');

export const predictionService = {
  create: (data: Omit<Prediction, 'id' | 'createdAt' | 'updatedAt'>) => crud.create(data),
  getAll: () => crud.getAll(orderBy('year', 'desc')),
  getById: (id: string) => crud.getById(id),
  update: crud.update,
  remove: crud.remove,
  subscribe: (
    cb: (rows: (Prediction & { id: string })[]) => void,
    onError?: (err: Error) => void,
  ) => crud.subscribe(cb, onError, orderBy('year', 'desc')),

  /**
   * Replace this user's answer for a given question (by index) on a prediction
   * card. Mutates the local copy then writes the whole `questions` array back
   * — Firestore can't update array elements in place.
   */
  async submitAnswer(
    prediction: Prediction & { id: string },
    questionIndex: number,
    answer: PredictionAnswer,
  ): Promise<void> {
    if (prediction.isLocked) throw new Error('הכרטיס נעול לעריכה.');
    const questions: PredictionQuestion[] = prediction.questions.map((q, i) => {
      if (i !== questionIndex) return q;
      const others = q.answers.filter((a) => a.userId !== answer.userId);
      return { ...q, answers: [...others, answer] };
    });
    await crud.update(prediction.id, { questions } as Partial<Prediction>);
  },

  async upsertGoal(
    prediction: Prediction & { id: string },
    goal: PredictionGoal,
  ): Promise<void> {
    const goals = [
      ...prediction.goals.filter((g) => g.userId !== goal.userId || g.goalText !== goal.goalText),
      goal,
    ];
    await crud.update(prediction.id, { goals } as Partial<Prediction>);
  },
};

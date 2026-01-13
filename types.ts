
export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
}

export interface UserAnswers {
  [key: number]: string;
}

export enum AppState {
  WELCOME = 'WELCOME',
  QUIZ = 'QUIZ',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  SITE = 'SITE'
}


export type Category = 
  | 'Comida' 
  | 'Cine' 
  | 'Lugares' 
  | 'Series' 
  | 'Compras' 
  | 'Rápido' 
  | 'Largo' 
  | 'Aventura' 
  | 'Finde';

export type Duration = '30m' | '1h' | '2h' | 'Tarde' | 'Día';

export interface Plan {
  id: string;
  title: string;
  category: Category;
  duration: Duration;
  note: string;
  priority: boolean;
  isCompleted: boolean;
  tags: string[];
  // New fields for scheduling
  scheduledDate?: string; // ISO String (YYYY-MM-DDTHH:mm)
  reminders?: number[]; // Array of minutes before the scheduled date to remind
}

export interface Goal {
  id: string;
  title: string;
  isCompleted: boolean;
  steps: { id: string; text: string; done: boolean }[];
}

export interface AppEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: 'date' | 'anniversary' | 'reminder';
  reminders?: number[]; // Array of days before
}

export interface Note {
  id: string;
  content: string;
  type: 'gift' | 'phrase' | 'idea';
}

export interface Memory {
  id: string;
  date: string;
  description: string;
  color: string; // Fallback background color
  imageBase64?: string; // Real image data
}

export interface LoggedTake {
  id: string;
  scene: string;
  take: number;
  prod: string;
  director: string;
  dop: string;
  timestamp: string;
}

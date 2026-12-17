export interface ShowEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  organizer: string;
  description: string | null;
  category: string;
  image: string | null;
  created_at: string;
  created_by: string | null;
}

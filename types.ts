export interface Comment {
  id: string;
  startTime: number;
  endTime?: number; // Optional: for time-range comments
  text: string;
}

export interface User {
  uid: string;
  name: string;
  username: string;
  email: string;
  photoURL: string;
  createdAt: string;
  points: number;
  totalPredictions?: number;
}

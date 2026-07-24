export interface UserInterface {
  id: string;
  fullName: string;
  identifier: string;
  role:  "ADMIN" | "STUDENT" | "TEACHER";
  createdAt: string;
  updatedAt: string;
  teacher?:{
    id: string;
  }
}

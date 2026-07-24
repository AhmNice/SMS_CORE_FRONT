import type { UserInterface } from "./user";

export interface TeacherInterface {
  id: string;
  userId: string;
  employeeNumber: string;
  department: string;
  email: string;
  phoneNumber?:string;
  address?:string;
  designation?: string;
  joinDate?: string;
  profilePictureUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherProfileInterface extends TeacherInterface {
  user: UserInterface;
}

export interface STeacherAssignmentInterface {
  id: string;
  teacherId: string;
  subjectId: string;
  classArmId: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt: Date;
  subject:{
    id: string;
    name:string,
  }
  classArm:{
    id: string;
    name:string,
    classLevel:{
      id: string;
      name:string,
    }
  }
}
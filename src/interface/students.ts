export interface studentDTO {
  passportUrl?: string;
  id: string;
  admissionNumber: string;
  age: number;
  gender: string;
  guardianContact?: string;
  guardianName?: string;
  user: {
    fullName: string;
    id?: string;
  };
  enrollments: {
    classArm: {
      name: string;
      id?: string;
    };
    classLevel: {
      name: string;
    };
  };
}

export interface studentResponse {
  students: studentDTO[];
  pagination: {
    total: string;
    page: string;
    limit: string;
    totalPages: string;
  };
}

export interface createStudentDTO {
  passportUrl?: string;
  fullName: string;
  age: number;
  gender: string;
  classArmId: string;
  sessionId: string;
  termId: string;
  guardianName: string;
  guardianContact: string;
  admissionNumber?: string;
}

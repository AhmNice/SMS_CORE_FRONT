export interface SubjectResultInterface {
  id: string;
  studentId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
  status:
    | "DRAFT"
    | "SAVED"
    | "SUBMITTED"
    | "APPROVED"
    | "REJECTED"
    | "PUBLISHED";
  test1: number | null;
  test2: number | null;
  exam: number | null;
  total: number | null;
  grade: string | null;
  remark: string | null;

  student: {
    id: string;
    admissionNumber: string;
    user: {
      fullName: string;
      identifier: string;
    };
  };
}

export interface ResultSubmissionInterface {
  id: string;
  termId: string;
  academicSessionId: string;
  classArmId: string;
  subjectId: string;
  submittedById: string;
  approvedById: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
  approvedAt: string;
  comment: string;
  teacher: {
    employeeNumber: string;
    email: string;
    user: {
      fullName: string;
    };
  };
  classArm: {
    name: string;
    classLevel: {
      name: string;
    };
  };
  subject: {
    name: string;
  };
}

export interface SubmissionDetailsInterface {
  id: string;
  termId: string;
  academicSession: string;
  status: string;
  academicSessionName: string;
  termName: string;
  results: SubjectResultInterface[];
}

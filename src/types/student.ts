export type StudentStatus = 'Active' | 'On Leave' | 'Graduated';

export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  course: string;
  year: number;
  status: StudentStatus;
  enrolledDate: string;
}

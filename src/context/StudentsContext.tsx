import { createContext, ReactNode, useContext, useState } from 'react';
import { initialStudents } from '../data/initialStudents';
import { Student } from '../types/student';

export type StudentInput = Omit<Student, 'id'>;

interface StudentsContextValue {
  students: Student[];
  addStudent: (input: StudentInput) => Student;
  updateStudent: (id: string, updates: StudentInput) => void;
  getStudentById: (id: string) => Student | undefined;
  getNextStudentCode: () => string;
}

const StudentsContext = createContext<StudentsContextValue | undefined>(
  undefined
);

export function StudentsProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(initialStudents);

  const getStudentById = (id: string) =>
    students.find((student) => student.id === id);

  const getNextStudentCode = () => {
    const highestNumber = students.reduce((max, student) => {
      const match = student.studentCode.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 0);

    const nextNumber = String(highestNumber + 1).padStart(3, '0');
    return `STU-2026-${nextNumber}`;
  };

  const addStudent = (input: StudentInput): Student => {
    const newStudent: Student = {
      ...input,
      id: String(Date.now()),
    };
    setStudents((prev) => [newStudent, ...prev]);
    return newStudent;
  };

  const updateStudent = (id: string, updates: StudentInput) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === id ? { ...updates, id } : student
      )
    );
  };

  return (
    <StudentsContext.Provider
      value={{
        students,
        addStudent,
        updateStudent,
        getStudentById,
        getNextStudentCode,
      }}
    >
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentsContext);
  if (!context) {
    throw new Error('useStudents must be used within a StudentsProvider');
  }
  return context;
}

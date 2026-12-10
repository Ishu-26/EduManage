import { onAuthStateChanged, User } from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { auth, logOut, signInWithGoogle } from '../lib/firebase';
import {
  createStudentApi,
  deleteStudentApi,
  fetchStudents,
  updateStudentApi,
} from '../services/studentApi';
import { Student } from '../types/student';

export type StudentInput = Omit<Student, 'id'>;

interface StudentsContextValue {
  students: Student[];
  loading: boolean;
  error: string | null;
  authUser: User | null;
  authLoading: boolean;
  signingIn: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshStudents: () => Promise<void>;
  addStudent: (input: StudentInput) => Promise<Student>;
  updateStudent: (id: string, updates: StudentInput) => Promise<Student>;
  deleteStudent: (id: string) => Promise<void>;
  getStudentById: (id: string) => Student | undefined;
  getNextStudentCode: () => string;
}

const StudentsContext = createContext<StudentsContextValue | undefined>(
  undefined
);

export function StudentsProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await fetchStudents();
      setStudents(records);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load student records.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);

      if (user) {
        void loadStudents();
      } else {
        setStudents([]);
        setError(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadStudents]);

  const signIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Google sign-in failed. Please try again.';
      setAuthError(message);
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await logOut();
  };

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

  const addStudent = async (input: StudentInput): Promise<Student> => {
    const created = await createStudentApi(input);
    setStudents((prev) => [created, ...prev]);
    return created;
  };

  const updateStudent = async (
    id: string,
    updates: StudentInput
  ): Promise<Student> => {
    const updated = await updateStudentApi(id, updates);
    setStudents((prev) =>
      prev.map((student) => (student.id === id ? updated : student))
    );
    return updated;
  };

  const deleteStudent = async (id: string): Promise<void> => {
    await deleteStudentApi(id);
    setStudents((prev) => prev.filter((student) => student.id !== id));
  };

  return (
    <StudentsContext.Provider
      value={{
        students,
        loading,
        error,
        authUser,
        authLoading,
        signingIn,
        authError,
        signIn,
        signOutUser,
        refreshStudents: loadStudents,
        addStudent,
        updateStudent,
        deleteStudent,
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

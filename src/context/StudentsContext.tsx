import { onAuthStateChanged } from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  auth,
  getAdminSessionToken,
  logOut,
  setAdminSessionToken,
  setUnauthorizedHandler,
  signInWithGoogle,
} from '../lib/firebase';
import {
  AuthenticatedUser,
  AuthStatus,
  fetchAuthStatus,
  fetchCurrentUserApi,
  loginAdminApi,
  loginDemoApi,
  loginStudentApi,
  registerStudentApi,
  setupPrimaryAdminApi,
  UserRole,
} from '../services/authApi';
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
  authUser: AuthenticatedUser | null;
  authLoading: boolean;
  authStatus: AuthStatus | null;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signIn: () => Promise<void>;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  setupPrimaryAdmin: (input: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  loginStudentWithPassword: (email: string, password: string) => Promise<void>;
  registerStudentWithPassword: (input: {
    displayName: string;
    email: string;
    password: string;
    studentCode?: string;
  }) => Promise<void>;
  loginDemo: (role: UserRole) => Promise<void>;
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
  const [authUser, setAuthUser] = useState<AuthenticatedUser | null>(null);
  const [firebaseAuthLoading, setFirebaseAuthLoading] = useState(true);
  const [authStatusLoading, setAuthStatusLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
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

  const refreshAuthStatus = useCallback(async () => {
    setAuthStatusLoading(true);
    try {
      const status = await fetchAuthStatus();
      setAuthStatus(status);
    } catch {
      setAuthStatus({
        envConfigured: false,
        hasClaimedAdmin: true,
        requiresSetup: false,
        demoEnabled: true,
      });
    } finally {
      setAuthStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setAdminSessionToken(null);
        setFirebaseAuthLoading(true);

        void fetchCurrentUserApi()
          .then((verifiedUser) => {
            if (!active || auth.currentUser?.uid !== fbUser.uid) return;
            setAuthUser(verifiedUser);
            setFirebaseAuthLoading(false);

            if (verifiedUser.role === 'ADMIN') {
              void loadStudents();
            } else {
              setStudents([]);
              setError(null);
              setLoading(false);
            }
          })
          .catch((err) => {
            if (!active) return;
            const message =
              err instanceof Error
                ? err.message
                : 'Unable to verify user session.';
            setAuthError(message);
            setAuthUser(null);
            setStudents([]);
            setFirebaseAuthLoading(false);
          });
        return;
      }

      if (!getAdminSessionToken()) {
        setAuthUser(null);
        setStudents([]);
        setError(null);
        setLoading(false);
      }
      setFirebaseAuthLoading(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadStudents]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAdminSessionToken(null);
      setAuthUser(null);
      setStudents([]);
      setError(null);
      setLoading(false);
      setAuthError('Your session has expired. Please sign in again.');
      if (auth.currentUser) {
        void logOut();
      }
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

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

  const loginWithPassword = async (email: string, password: string) => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await loginAdminApi({ email, password });
      setAdminSessionToken(result.token);
      setAuthUser(result.user);
      if (result.user.role === 'ADMIN') {
        await loadStudents();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(message);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const setupPrimaryAdmin = async (input: {
    displayName: string;
    email: string;
    password: string;
  }) => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await setupPrimaryAdminApi(input);
      setAdminSessionToken(result.token);
      setAuthUser(result.user);
      setAuthStatus({
        envConfigured: false,
        hasClaimedAdmin: true,
        requiresSetup: false,
      });
      if (result.user.role === 'ADMIN') {
        await loadStudents();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to create admin account.';
      setAuthError(message);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const loginStudentWithPassword = async (email: string, password: string) => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await loginStudentApi({ email, password });
      setAdminSessionToken(result.token);
      setAuthUser(result.user);
      setStudents([]);
      setError(null);
      setLoading(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(message);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const registerStudentWithPassword = async (input: {
    displayName: string;
    email: string;
    password: string;
    studentCode?: string;
  }) => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await registerStudentApi(input);
      setAdminSessionToken(result.token);
      setAuthUser(result.user);
      setStudents([]);
      setError(null);
      setLoading(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to create student account.';
      setAuthError(message);
      throw err;
    } finally {
      setSigningIn(false);
    }
  };

  const loginDemo = async (role: UserRole) => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await loginDemoApi(role);
      setAdminSessionToken(result.token);
      setAuthUser(result.user);
      if (result.user.role === 'ADMIN') {
        await loadStudents();
      } else {
        setStudents([]);
        setError(null);
        setLoading(false);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Demo sign-in failed.';
      setAuthError(message);
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    setAdminSessionToken(null);
    setAuthUser(null);
    setStudents([]);
    setError(null);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Best-effort server logout notification
    }
    if (auth.currentUser) {
      await logOut();
    }
    await refreshAuthStatus();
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
        authLoading: firebaseAuthLoading || (!authUser && authStatusLoading),
        authStatus,
        signingIn,
        authError,
        clearAuthError,
        signIn,
        loginWithPassword,
        setupPrimaryAdmin,
        loginStudentWithPassword,
        registerStudentWithPassword,
        loginDemo,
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

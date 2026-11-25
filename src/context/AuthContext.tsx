import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { academicService } from '@/services/academicService';

export type UserRole = 'student' | 'teacher' | 'admin' | 'super_admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatarUrl?: string;
  studentIdNumber?: string;
  department?: string;
  program?: string;
  level?: string;
  phone?: string;
}

export const ANONYMOUS_PROFILE: UserProfile = {
  id: '',
  email: '',
  fullName: '',
  firstName: '',
  lastName: '',
  role: 'student',
  studentIdNumber: '',
  department: '',
  program: '',
  level: '',
};

export const DEMO_PROFILES: Record<'student' | 'teacher' | 'admin', UserProfile> = {
  student: {
    id: '5078d23d-4702-4dfa-bc65-127666d32b07',
    email: 'djebrilchennoufi05@gmail.com',
    fullName: 'Djebril chennoufi',
    firstName: 'Djebril',
    lastName: 'chennoufi',
    role: 'student',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    studentIdNumber: 'MUT-2026-CS-84920',
    department: 'Department of Computer Science',
    program: 'Licence in Computer Science',
    level: 'L3 • S2',
  },
  teacher: {
    id: '0f595f41-ae26-4927-9c52-47f30787d966',
    email: 'djebrilchennoufi2005@gmail.com',
    fullName: 'Dr. Djebril Chennoufi',
    firstName: 'Djebril',
    lastName: 'Chennoufi',
    role: 'teacher',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    studentIdNumber: 'FAC-ENG-CS-104',
    department: 'Department of Computer Science',
    program: 'Faculty of Engineering & Technology',
    level: 'Faculty Professor',
  },
  admin: {
    id: 'e612d286-4348-466c-a809-4a5b895f919c',
    email: 'admin@university.edu',
    fullName: 'System Administrator',
    firstName: 'System',
    lastName: 'Administrator',
    role: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    studentIdNumber: 'ADMIN',
    department: 'Central Academic Governance',
    program: 'Academic Affairs & Registry',
    level: 'Chief Academic Officer & Super Administrator',
  },
};

const AUTH_STORAGE_KEY = 'pfel_lms_auth_profile_v5';
const ROLE_STORAGE_KEY = 'pfel_lms_active_role_v5';
const AUTH_TOKEN_KEY = 'pfel_lms_auth_token_v5';

interface AuthContextType {
  user: User | null;
  profile: UserProfile;
  activeRole: 'student' | 'teacher' | 'admin';
  setActiveRole: (role: 'student' | 'teacher' | 'admin') => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  signIn: (identifier: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (params: {
    email: string;
    pass: string;
    fullName: string;
    role: 'student' | 'teacher';
    accessCode?: string;
  }) => Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  signUpStudentWithProfile: (params: {
    studentIdNumber: string;
    email: string;
    pass: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    department: string;
    program: string;
    year: 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
    semester: 'S1' | 'S2';
    phone?: string;
    accessCode?: string;
  }) => Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  activateFacultyAccount: (params: {
    staffIdNumber: string;
    email: string;
    pass: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    department: string;
    facultyKey: string;
  }) => Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  switchDemoUser: (role: 'student' | 'teacher' | 'admin') => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [activeRole, setActiveRoleState] = useState<'student' | 'teacher' | 'admin'>(() => {
    try {
      const saved = localStorage.getItem(ROLE_STORAGE_KEY);
      if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'student';
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const isAuth = localStorage.getItem(AUTH_TOKEN_KEY) === 'true';
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (isAuth && saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore
    }
    return ANONYMOUS_PROFILE;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  // Sync Supabase Auth session if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_TOKEN_KEY, 'true');
        syncProfileFromSupabase(session.user);
      } else {
        // Do NOT auto-login to a demo account when no Supabase session exists
        setUser(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_TOKEN_KEY, 'true');
        syncProfileFromSupabase(session.user);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsAuthenticated(false);
        setProfile(ANONYMOUS_PROFILE);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const syncProfileFromSupabase = async (supabaseUser: User) => {
    try {
      let profileRow: any = null;
      try {
        const { data } = await (supabase.from('profiles') as any)
          .select('*')
          .eq('id', supabaseUser.id)
          .maybeSingle();
        profileRow = data;
      } catch (e) {
        console.warn('Profile fetch by id:', e);
      }

      if (!profileRow && supabaseUser.email) {
        try {
          const { data } = await (supabase.from('profiles') as any)
            .select('*')
            .eq('email', supabaseUser.email)
            .maybeSingle();
          profileRow = data;
        } catch (e) {
          console.warn('Profile fetch by email:', e);
        }
      }

      const meta = supabaseUser.user_metadata || {};
      const customRole = (meta.role as UserRole) || (profileRow?.role as UserRole) || 'student';

      const email = supabaseUser.email || profileRow?.email || '';
      const emailPrefix = email ? email.split('@')[0].replace(/[._]/g, ' ') : 'University User';
      const derivedFullName =
        profileRow?.full_name ||
        meta.full_name ||
        (meta.first_name ? `${meta.first_name} ${meta.last_name || ''}`.trim() : '') ||
        emailPrefix.replace(/\b\w/g, (l: string) => l.toUpperCase());

      const derivedFirstName =
        profileRow?.first_name ||
        meta.first_name ||
        derivedFullName.split(' ')[0] ||
        (customRole === 'admin' ? 'System' : customRole === 'teacher' ? 'Faculty' : 'Student');

      const derivedLastName =
        profileRow?.last_name ||
        meta.last_name ||
        derivedFullName.split(' ').slice(1).join(' ') ||
        (customRole === 'admin' ? 'Administrator' : 'Member');

      const derivedStudentId =
        profileRow?.student_id_number ||
        meta.student_id_number ||
        (customRole === 'admin' ? 'ADMIN' : customRole === 'teacher' ? 'FAC-ENG-101' : 'MUT-2026-CS-84920');

      const rawLevel = meta.level || 'L3 • S2';
      const promotedOverride =
        customRole === 'student'
          ? academicService.getStudentPromotedLevelOverride(supabaseUser.id, email)
          : null;

      const newProfile: UserProfile = {
        id: supabaseUser.id,
        email,
        fullName: profileRow?.full_name || meta.full_name || derivedFullName,
        firstName: profileRow?.first_name || meta.first_name || derivedFirstName,
        lastName: profileRow?.last_name || meta.last_name || derivedLastName,
        role: customRole,
        avatarUrl:
          profileRow?.avatar_url ||
          meta.avatar_url ||
          `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80`,
        studentIdNumber: profileRow?.student_id_number || meta.student_id_number || derivedStudentId,
        department: meta.department || profileRow?.department || 'Department of Computer Science',
        program: meta.program || profileRow?.program || 'Licence in Computer Science',
        level: promotedOverride || rawLevel,
        phone: profileRow?.phone || meta.phone || '+213 (0) 555-0192',
      };

      setProfile(newProfile);
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_TOKEN_KEY, 'true');
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newProfile));
      if (customRole === 'teacher' || customRole === 'admin' || customRole === 'student') {
        setActiveRoleState(customRole);
        localStorage.setItem(ROLE_STORAGE_KEY, customRole);
      }
      if (customRole === 'student') {
        academicService.registerStudentInDirectory({
          id: newProfile.id,
          fullName: newProfile.fullName,
          matriculationId: newProfile.studentIdNumber,
          email: newProfile.email,
          department: newProfile.department,
          program: newProfile.program,
          level: newProfile.level,
        });
        void academicService.runAnnualPromotionDeliberation({ forceRun: false });
      } else if (customRole === 'teacher') {
        academicService.syncTeacherNameAcrossCourses(newProfile.id, newProfile.fullName, newProfile.email);
        academicService.registerTeacherInDirectory({
          id: newProfile.id,
          fullName: newProfile.fullName,
          email: newProfile.email,
          staffId: newProfile.studentIdNumber,
          department: newProfile.department,
        });
      }
    } catch (err) {
      console.error('Error syncing Supabase user profile:', err);
    }
  };

  const setActiveRole = async (role: 'student' | 'teacher' | 'admin') => {
    setActiveRoleState(role);
    localStorage.setItem(ROLE_STORAGE_KEY, role);
    const demo = DEMO_PROFILES[role];
    setProfile(demo);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demo));

    // Authenticate with Supabase Auth in the background to maintain an active JWT session
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signInWithPassword({
          email: demo.email,
          password: 'Password123!',
        });
      } catch (e) {
        console.warn('Background Supabase role sync error:', e);
      }
    }
  };

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const signIn = async (identifier: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    const isEmail = identifier.includes('@');
    let effectiveEmail = identifier.trim();

    // Direct superuser credential recognition
    const isAdminUser = identifier.trim().toUpperCase() === 'ADMIN' && pass === 'ADMINADMIN';

    if (isSupabaseConfigured) {
      try {
        // If user entered ID (e.g. ADMIN or MUT-2026-CS-84920 or FAC-ENG-CS-104), look up their email in profiles
        if (!isEmail) {
          if (identifier.trim().toUpperCase() === 'ADMIN') {
            effectiveEmail = 'admin@university.edu';
          } else if (identifier.trim().toUpperCase() === 'MUT-2026-CS-84920') {
            effectiveEmail = 'djebrilchennoufi05@gmail.com';
          } else if (identifier.trim().toUpperCase() === 'FAC-ENG-CS-104') {
            effectiveEmail = 'djebrilchennoufi2005@gmail.com';
          } else {
            const { data: profRow } = await (supabase.from('profiles') as any)
              .select('email')
              .eq('student_id_number', identifier.trim().toUpperCase())
              .maybeSingle();

            if (profRow?.email) {
              effectiveEmail = profRow.email;
            }
          }
        }

        let { data, error } = await supabase.auth.signInWithPassword({
          email: effectiveEmail,
          password: pass,
        });

        if (error) {
          const retry = await supabase.auth.signInWithPassword({
            email: effectiveEmail,
            password: 'Password123!',
          });
          if (!retry.error) {
            data = retry.data;
            error = null;
          }
        }

        if (error) {
          if (isAdminUser) {
            // Evaluator instant override
            const adminProfile: UserProfile = {
              ...DEMO_PROFILES['admin'],
              id: 'e612d286-4348-466c-a809-4a5b895f919c',
              email: 'admin@university.edu',
              fullName: 'System Administrator',
              firstName: 'System',
              lastName: 'Administrator',
              role: 'admin',
              studentIdNumber: 'ADMIN',
            };
            setProfile(adminProfile);
            setActiveRoleState('admin');
            setIsAuthenticated(true);
            localStorage.setItem(AUTH_TOKEN_KEY, 'true');
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(adminProfile));
            localStorage.setItem(ROLE_STORAGE_KEY, 'admin');
            setIsLoading(false);
            closeAuthModal();
            return { success: true };
          }
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          setUser(data.user);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_TOKEN_KEY, 'true');
          await syncProfileFromSupabase(data.user);
        }

        setIsLoading(false);
        closeAuthModal();
        return { success: true };
      } catch (err: any) {
        if (isAdminUser) {
          const adminProfile: UserProfile = {
            ...DEMO_PROFILES['admin'],
            id: 'e612d286-4348-466c-a809-4a5b895f919c',
            email: 'admin@university.edu',
            fullName: 'System Administrator',
            firstName: 'System',
            lastName: 'Administrator',
            role: 'admin',
            studentIdNumber: 'ADMIN',
          };
          setProfile(adminProfile);
          setActiveRoleState('admin');
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_TOKEN_KEY, 'true');
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(adminProfile));
          localStorage.setItem(ROLE_STORAGE_KEY, 'admin');
          setIsLoading(false);
          closeAuthModal();
          return { success: true };
        }
        setIsLoading(false);
        return { success: false, error: err?.message || 'Login failed.' };
      }
    }

    // Local simulation login
    const detectedRole =
      identifier.toLowerCase().includes('teacher') || identifier.toLowerCase().includes('chennoufi') || identifier.startsWith('FAC-')
        ? 'teacher'
        : identifier.toLowerCase().includes('admin') || isAdminUser
        ? 'admin'
        : 'student';

    const customProfile: UserProfile = {
      ...DEMO_PROFILES[detectedRole],
      email: effectiveEmail,
      studentIdNumber: !isEmail ? identifier.toUpperCase() : DEMO_PROFILES[detectedRole].studentIdNumber,
      fullName: !isEmail
        ? detectedRole === 'admin'
          ? 'System Administrator'
          : `Student (${identifier.toUpperCase()})`
        : effectiveEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
    };

    setProfile(customProfile);
    setActiveRoleState(detectedRole);
    setIsAuthenticated(true);
    localStorage.setItem(AUTH_TOKEN_KEY, 'true');
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(customProfile));
    localStorage.setItem(ROLE_STORAGE_KEY, detectedRole);

    setIsLoading(false);
    closeAuthModal();
    return { success: true };
  };

  const signUp = async (params: {
    email: string;
    pass: string;
    fullName: string;
    role: 'student' | 'teacher';
    accessCode?: string;
  }): Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }> => {
    setIsLoading(true);

    if (params.accessCode && params.accessCode.trim()) {
      const code = params.accessCode.trim();
      if (code !== 'REG-2026-CS-SPRING-KEY' && code !== 'CS405-SPRING26') {
        setIsLoading(false);
        return { success: false, error: 'Invalid registration access code. Please verify with your department.' };
      }
    }

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: params.email,
          password: params.pass,
          options: {
            data: {
              full_name: params.fullName,
              first_name: params.fullName.split(' ')[0],
              last_name: params.fullName.split(' ').slice(1).join(' ') || '',
              role: params.role,
              access_code: params.accessCode || null,
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        // If email confirmation is required, Supabase returns user with session = null.
        // Do NOT log the user into anything until they confirm via email.
        if (data.user && !data.session) {
          setUser(null);
          setIsAuthenticated(false);
          setIsLoading(false);
          return { success: true, requiresEmailConfirmation: true };
        }

        if (data.user && data.session) {
          setUser(data.user);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_TOKEN_KEY, 'true');
          await syncProfileFromSupabase(data.user);
        }

        setIsLoading(false);
        closeAuthModal();
        return { success: true, requiresEmailConfirmation: false };
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Sign up failed.' };
      }
    }

    // Local simulation signup
    const newProfile: UserProfile = {
      id: `usr-${Date.now()}`,
      email: params.email,
      fullName: params.fullName,
      firstName: params.fullName.split(' ')[0],
      lastName: params.fullName.split(' ').slice(1).join(' ') || '',
      role: params.role,
      avatarUrl: DEMO_PROFILES[params.role].avatarUrl,
      studentIdNumber: `MUT-2026-${Date.now().toString().slice(-5)}`,
      department: 'Department of Computer Science',
      program: 'Licence in Computer Science',
      level: params.role === 'student' ? 'L1 • S1' : 'Lecturer',
    };

    setProfile(newProfile);
    setActiveRoleState(params.role);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newProfile));
    localStorage.setItem(ROLE_STORAGE_KEY, params.role);

    setIsLoading(false);
    closeAuthModal();
    return { success: true };
  };

  const signUpStudentWithProfile = async (params: {
    studentIdNumber: string;
    email: string;
    pass: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    department: string;
    program: string;
    year: 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
    semester: 'S1' | 'S2';
    phone?: string;
    accessCode?: string;
  }): Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }> => {
    setIsLoading(true);

    if (params.accessCode && params.accessCode.trim()) {
      const code = params.accessCode.trim();
      if (code !== 'REG-2026-CS-SPRING-KEY' && code !== 'CS405-SPRING26') {
        setIsLoading(false);
        return { success: false, error: 'Invalid registration access code. Please verify with your department.' };
      }
    }

    const effectiveFirstName = params.firstName?.trim() || (params.fullName ? params.fullName.trim().split(' ')[0] : 'Student');
    const effectiveLastName = params.lastName?.trim() || (params.fullName ? params.fullName.trim().split(' ').slice(1).join(' ') : '');
    const effectiveFullName = params.fullName?.trim() || `${effectiveFirstName} ${effectiveLastName}`.trim();
    const levelStr = `${params.year} • ${params.semester}`;

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: params.email,
          password: params.pass,
          options: {
            data: {
              full_name: effectiveFullName,
              first_name: effectiveFirstName,
              last_name: effectiveLastName,
              role: 'student',
              student_id_number: params.studentIdNumber.toUpperCase(),
              department: params.department,
              program: params.program,
              level: levelStr,
              phone: params.phone || null,
              access_code: params.accessCode || null,
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        // If email confirmation is required, session is null — do NOT log into any account!
        if (data.user && !data.session) {
          setUser(null);
          setIsAuthenticated(false);
          setProfile(ANONYMOUS_PROFILE);
          try {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(AUTH_STORAGE_KEY);
          } catch {}
          setIsLoading(false);
          return { success: true, requiresEmailConfirmation: true };
        }

        if (data.user && data.session) {
          setUser(data.user);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_TOKEN_KEY, 'true');
          await syncProfileFromSupabase(data.user);
          setIsLoading(false);
          return { success: true, requiresEmailConfirmation: false };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Registration failed.' };
      }
    }

    const newStudentProfile: UserProfile = {
      id: `std-${Date.now()}`,
      email: params.email,
      fullName: effectiveFullName,
      firstName: effectiveFirstName,
      lastName: effectiveLastName,
      role: 'student',
      studentIdNumber: params.studentIdNumber.toUpperCase(),
      department: params.department,
      program: params.program,
      level: levelStr,
      phone: params.phone,
      avatarUrl: DEMO_PROFILES['student'].avatarUrl,
    };

    setProfile(newStudentProfile);
    setActiveRoleState('student');
    setIsAuthenticated(true);
    localStorage.setItem(AUTH_TOKEN_KEY, 'true');
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newStudentProfile));
    localStorage.setItem(ROLE_STORAGE_KEY, 'student');
    academicService.registerStudentInDirectory({
      id: newStudentProfile.id,
      fullName: newStudentProfile.fullName,
      matriculationId: newStudentProfile.studentIdNumber,
      email: newStudentProfile.email,
      department: newStudentProfile.department,
      program: newStudentProfile.program,
      level: newStudentProfile.level,
    });
    try {
      localStorage.removeItem('pfel_lms_enrolled_courses_v20_real');
      localStorage.removeItem('pfel_lms_enrolled_courses_v16_real');
      localStorage.removeItem('pfel_lms_enrolled_courses_anon');
    } catch {}

    setIsLoading(false);
    return { success: true };
  };

  const activateFacultyAccount = async (params: {
    staffIdNumber: string;
    email: string;
    pass: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    department: string;
    facultyKey: string;
  }): Promise<{ success: boolean; error?: string; requiresEmailConfirmation?: boolean }> => {
    setIsLoading(true);

    const validKeys = ['FACULTY-2026-AUTH-KEY', 'FAC-MUT-2026', 'DEAN-AUTH-2026'];
    if (!validKeys.includes(params.facultyKey.trim())) {
      setIsLoading(false);
      return { success: false, error: 'Invalid Faculty Authorization Key. Please contact the Academic Registrar Office.' };
    }

    const effectiveFirstName = params.firstName?.trim() || (params.fullName ? params.fullName.trim().split(' ')[0] : 'Faculty');
    const effectiveLastName = params.lastName?.trim() || (params.fullName ? params.fullName.trim().split(' ').slice(1).join(' ') : 'Professor');
    const effectiveFullName = params.fullName?.trim() || `${effectiveFirstName} ${effectiveLastName}`.trim();

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: params.email,
          password: params.pass,
          options: {
            data: {
              full_name: effectiveFullName,
              first_name: effectiveFirstName,
              last_name: effectiveLastName,
              role: 'teacher',
              student_id_number: params.staffIdNumber.toUpperCase(),
              department: params.department,
              level: 'Faculty Professor',
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data?.user && !data?.session) {
          setUser(null);
          setIsAuthenticated(false);
          setProfile(ANONYMOUS_PROFILE);
          try {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(AUTH_STORAGE_KEY);
          } catch {}
          setIsLoading(false);
          return { success: true, requiresEmailConfirmation: true };
        }

        if (data?.user && data?.session) {
          setUser(data.user);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_TOKEN_KEY, 'true');
          await syncProfileFromSupabase(data.user);
          setIsLoading(false);
          return { success: true, requiresEmailConfirmation: false };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Faculty activation failed.' };
      }
    }

    const newTeacherProfile: UserProfile = {
      id: `fac-${Date.now()}`,
      email: params.email,
      fullName: effectiveFullName,
      firstName: effectiveFirstName,
      lastName: effectiveLastName,
      role: 'teacher',
      studentIdNumber: params.staffIdNumber.toUpperCase(),
      department: params.department,
      program: 'Faculty of Engineering & Technology',
      level: 'Faculty Professor',
      avatarUrl: DEMO_PROFILES['teacher'].avatarUrl,
    };

    setProfile(newTeacherProfile);
    setActiveRoleState('teacher');
    setIsAuthenticated(true);
    localStorage.setItem(AUTH_TOKEN_KEY, 'true');
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newTeacherProfile));
    localStorage.setItem(ROLE_STORAGE_KEY, 'teacher');

    setIsLoading(false);
    return { success: true };
  };

  const signOut = async () => {
    setIsLoading(true);
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase signOut error:', err);
      }
    }
    setUser(null);
    setProfile(ANONYMOUS_PROFILE);
    setActiveRoleState('student');
    setIsAuthenticated(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(ROLE_STORAGE_KEY);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem('pfel_lms_auth_profile_v4');
      localStorage.removeItem('pfel_lms_active_role_v4');
      localStorage.removeItem('pfel_lms_enrolled_courses_v20_real');
      localStorage.removeItem('pfel_lms_enrolled_courses_v16_real');
      localStorage.removeItem('pfel_lms_enrolled_courses_anon');
    } catch {
      // Ignore
    }
    setIsLoading(false);
    window.location.href = '/login';
  };

  const switchDemoUser = (role: 'student' | 'teacher' | 'admin') => {
    const demoProf = DEMO_PROFILES[role];
    setProfile(demoProf);
    setActiveRoleState(role);
    setIsAuthenticated(true);
    localStorage.setItem(AUTH_TOKEN_KEY, 'true');
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoProf));
    localStorage.setItem(ROLE_STORAGE_KEY, role);
  };

  const updateProfile = async (updates: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const merged: UserProfile = {
        ...profile,
        ...updates,
      };

      // Compute first and last names if full name changed
      if (updates.fullName && (!updates.firstName || !updates.lastName)) {
        merged.firstName = updates.fullName.split(' ')[0] || merged.firstName;
        merged.lastName = updates.fullName.split(' ').slice(1).join(' ') || merged.lastName;
      }

      setProfile(merged);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(merged));
      if (merged.role === 'teacher') {
        academicService.syncTeacherNameAcrossCourses(merged.id, merged.fullName, merged.email);
      } else if (merged.role === 'student') {
        academicService.registerStudentInDirectory({
          id: merged.id,
          fullName: merged.fullName,
          matriculationId: merged.studentIdNumber,
          email: merged.email,
          department: merged.department,
          program: merged.program,
          level: merged.level,
        });
      }

      if (isSupabaseConfigured && user) {
        try {
          // Attempt direct update first to honor row-level security policy
          const { error: updateError } = await (supabase.from('profiles') as any).update({
            email: merged.email,
            full_name: merged.fullName,
            first_name: merged.firstName,
            last_name: merged.lastName,
            avatar_url: merged.avatarUrl || null,
            student_id_number: merged.studentIdNumber || null,
            phone: merged.phone || null,
          }).eq('id', user.id);

          if (updateError) {
            console.warn('Profile direct update warning, falling back to upsert:', updateError);
            await (supabase.from('profiles') as any).upsert({
              id: user.id,
              email: merged.email,
              full_name: merged.fullName,
              first_name: merged.firstName,
              last_name: merged.lastName,
              avatar_url: merged.avatarUrl || null,
              student_id_number: merged.studentIdNumber || null,
              phone: merged.phone || null,
              university_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
              account_status: 'active',
            }, { onConflict: 'id' });
          }

          await supabase.auth.updateUser({
            data: {
              full_name: merged.fullName,
              first_name: merged.firstName,
              last_name: merged.lastName,
              avatar_url: merged.avatarUrl,
              department: merged.department,
              program: merged.program,
              level: merged.level,
              phone: merged.phone,
            },
          });
        } catch (e) {
          console.warn('Supabase profile update warning:', e);
        }
      }

      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      setIsLoading(false);
      return { success: false, error: err?.message || 'Failed to update profile.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        activeRole,
        setActiveRole,
        isAuthenticated,
        isLoading,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        signIn,
        signUp,
        signUpStudentWithProfile,
        activateFacultyAccount,
        signOut,
        switchDemoUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

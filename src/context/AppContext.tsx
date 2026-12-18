import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  loginWithGoogle,
  logoutFirebase,
  OperationType,
} from '../firebase';
import {
  AdminModule,
  Appointment,
  AppointmentStatus,
  AvailabilityConfig,
  ClientSummary,
  ContactPeriod,
  DEFAULT_SERVICES,
  DEFAULT_USER_PROFILE,
  FinancialEntry,
  GalleryItem,
  NotificationItem,
  ProfileTab,
  QuoteRequest,
  QuoteStatus,
  ReviewItem,
  SEED_APPOINTMENTS,
  SEED_AVAILABILITY,
  SEED_CLIENTS,
  SEED_FINANCIALS,
  SEED_GALLERY,
  SEED_NOTIFICATIONS,
  SEED_QUOTES,
  SEED_REVIEWS,
  ServiceItem,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'carioca_eletrica_state_v1';

interface PersistedLocalState {
  profile: UserProfile;
  appointments: Appointment[];
  quotes: QuoteRequest[];
  notifications: NotificationItem[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  availability: AvailabilityConfig;
  financials: FinancialEntry[];
  services: ServiceItem[];
  clients: ClientSummary[];
}

function loadLocalState(): PersistedLocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedLocalState>;
      return {
        profile: parsed.profile || DEFAULT_USER_PROFILE,
        appointments: parsed.appointments || SEED_APPOINTMENTS,
        quotes: parsed.quotes || SEED_QUOTES,
        notifications: parsed.notifications || SEED_NOTIFICATIONS,
        gallery: parsed.gallery || SEED_GALLERY,
        reviews: parsed.reviews || SEED_REVIEWS,
        availability: parsed.availability || SEED_AVAILABILITY,
        financials: parsed.financials || SEED_FINANCIALS,
        services: parsed.services || DEFAULT_SERVICES,
        clients: parsed.clients || SEED_CLIENTS,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    profile: DEFAULT_USER_PROFILE,
    appointments: SEED_APPOINTMENTS,
    quotes: SEED_QUOTES,
    notifications: SEED_NOTIFICATIONS,
    gallery: SEED_GALLERY,
    reviews: SEED_REVIEWS,
    availability: SEED_AVAILABILITY,
    financials: SEED_FINANCIALS,
    services: DEFAULT_SERVICES,
    clients: SEED_CLIENTS,
  };
}

interface ToastState {
  id: number;
  message: string;
  variant: 'success' | 'info' | 'error';
}

interface AppContextValue {
  view: import('../types').AppView;
  setView: (view: import('../types').AppView) => void;
  profileTab: ProfileTab;
  setProfileTab: (tab: ProfileTab) => void;
  adminModule: AdminModule;
  setAdminModule: (mod: AdminModule) => void;
  preselectedService: string;
  setPreselectedService: (service: string) => void;

  authReady: boolean;
  firebaseUser: User | null;
  sessionMode: 'guest' | 'client' | 'admin';
  isAdminUser: boolean;

  profile: UserProfile;
  appointments: Appointment[];
  quotes: QuoteRequest[];
  notifications: NotificationItem[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  availability: AvailabilityConfig;
  financials: FinancialEntry[];
  services: ServiceItem[];
  clients: ClientSummary[];

  toast: ToastState | null;
  showToast: (message: string, variant?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;

  signInGoogle: (targetView?: 'client-home' | 'admin') => Promise<void>;
  signInDemoClient: (customProfile?: Partial<UserProfile>) => void;
  signInDemoAdmin: () => void;
  signOutSession: () => Promise<void>;

  createAppointment: (payload: {
    serviceName: string;
    description: string;
    date: string;
    time: string;
    clientName?: string;
    clientAddress?: string;
    clientNeighborhood?: string;
    clientPhone?: string;
    status?: AppointmentStatus;
  }) => Promise<boolean>;

  updateAppointmentStatus: (
    id: string,
    status: AppointmentStatus,
    price?: number
  ) => Promise<void>;

  createQuote: (payload: {
    serviceName: string;
    description: string;
    address: string;
    contactPeriod: ContactPeriod;
    photoUrls: string[];
  }) => Promise<QuoteRequest>;

  updateQuoteAdmin: (
    id: string,
    status: QuoteStatus,
    estimatedValue?: number,
    adminNotes?: string
  ) => Promise<void>;

  respondQuoteClient: (id: string, approve: boolean) => Promise<void>;

  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'authorId'>) => Promise<void>;
  updateGalleryTitle: (id: string, title: string) => Promise<void>;
  removeGalleryItem: (id: string) => Promise<void>;

  submitReview: (payload: {
    serviceName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  toggleReviewApproval: (id: string, approved: boolean) => Promise<void>;

  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  requestAccountDeletion: () => Promise<void>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  updateAvailability: (next: AvailabilityConfig) => Promise<void>;
  toggleBlockedDate: (dateStr: string) => Promise<void>;

  addFinancialEntry: (entry: Omit<FinancialEntry, 'id'>) => Promise<void>;
  toggleServiceActive: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initial = useMemo(() => loadLocalState(), []);

  const [view, setViewState] = useState<import('../types').AppView>('site');
  const [profileTab, setProfileTab] = useState<ProfileTab>('historico');
  const [adminModule, setAdminModule] = useState<AdminModule>('dashboard');
  const [preselectedService, setPreselectedService] = useState<string>(
    'Troca de tomadas'
  );

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [sessionMode, setSessionMode] = useState<'guest' | 'client' | 'admin'>(
    'client'
  );

  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [appointments, setAppointments] = useState<Appointment[]>(
    initial.appointments
  );
  const [quotes, setQuotes] = useState<QuoteRequest[]>(initial.quotes);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initial.notifications
  );
  const [gallery, setGallery] = useState<GalleryItem[]>(initial.gallery);
  const [reviews, setReviews] = useState<ReviewItem[]>(initial.reviews);
  const [availability, setAvailability] = useState<AvailabilityConfig>(
    initial.availability
  );
  const [financials, setFinancials] = useState<FinancialEntry[]>(
    initial.financials
  );
  const [services, setServices] = useState<ServiceItem[]>(initial.services);
  const [clients, setClients] = useState<ClientSummary[]>(initial.clients);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, variant: 'success' | 'info' | 'error' = 'success') => {
      setToast({ id: Date.now(), message, variant });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const setView = useCallback((nextView: import('../types').AppView) => {
    setViewState(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Persist local state cleanly
  useEffect(() => {
    try {
      const payload: PersistedLocalState = {
        profile,
        appointments,
        quotes,
        notifications,
        gallery,
        reviews,
        availability,
        financials,
        services,
        clients,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    profile,
    appointments,
    quotes,
    notifications,
    gallery,
    reviews,
    availability,
    financials,
    services,
    clients,
  ]);

  const isAdminUser = useMemo(() => {
    if (sessionMode === 'admin') return true;
    if (
      firebaseUser?.email === ADMIN_EMAIL &&
      firebaseUser?.emailVerified === true
    ) {
      return true;
    }
    return false;
  }, [sessionMode, firebaseUser]);

  // Listen to Firebase Auth state & load Firestore data when signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user || !user.emailVerified) {
        return;
      }

      const isUserAdmin = user.email === ADMIN_EMAIL;
      setSessionMode(isUserAdmin ? 'admin' : 'client');

      try {
        // Load or create user profile
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            uid: user.uid,
            name: String(data.name || user.displayName || 'Cliente'),
            email: String(data.email || user.email || ''),
            cpf: String(data.cpf || ''),
            whatsapp: String(data.whatsapp || '(45) 99912-3456'),
            phone: String(data.phone || ''),
            zipCode: String(data.zipCode || '85810-011'),
            street: String(data.street || 'Rua Paraná'),
            number: String(data.number || '1420'),
            neighborhood: String(data.neighborhood || 'Centro'),
            complement: String(data.complement || ''),
            city: String(data.city || 'Cascavel'),
            state: String(data.state || 'PR'),
            pushEnabled: data.pushEnabled !== false,
            role: isUserAdmin ? 'admin' : 'client',
          });
        } else {
          const newProfile: UserProfile = {
            ...DEFAULT_USER_PROFILE,
            uid: user.uid,
            name: (user.displayName || 'Cliente').slice(0, 120),
            email: (user.email || 'cliente@exemplo.com').slice(0, 160),
            role: 'client',
          };
          await setDoc(userRef, {
            uid: newProfile.uid,
            name: newProfile.name,
            email: newProfile.email,
            whatsapp: newProfile.whatsapp,
            neighborhood: newProfile.neighborhood,
            street: newProfile.street,
            number: newProfile.number,
            city: newProfile.city,
            state: newProfile.state,
            pushEnabled: true,
            role: 'client',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }

        // Load scoped appointments
        const aptQuery = isUserAdmin
          ? query(collection(db, 'appointments'), limit(50))
          : query(
              collection(db, 'appointments'),
              where('clientId', '==', user.uid),
              limit(50)
            );
        const aptDocs = await getDocs(aptQuery);
        if (!aptDocs.empty) {
          const loadedApts: Appointment[] = aptDocs.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              clientId: String(data.clientId || ''),
              clientName: String(data.clientName || ''),
              clientNeighborhood: String(data.clientNeighborhood || 'Cascavel'),
              clientAddress: String(data.clientAddress || ''),
              clientPhone: String(data.clientPhone || ''),
              serviceName: String(data.serviceName || ''),
              description: String(data.description || ''),
              date: String(data.date || ''),
              time: String(data.time || ''),
              status: (data.status as AppointmentStatus) || 'Pendente',
              price: typeof data.price === 'number' ? data.price : undefined,
              notes: data.notes ? String(data.notes) : undefined,
            };
          });
          setAppointments((prev) => {
            const byId = new Map(prev.map((a) => [a.id, a]));
            loadedApts.forEach((a) => byId.set(a.id, a));
            return Array.from(byId.values());
          });
        }

        // Load scoped quotes
        const quoQuery = isUserAdmin
          ? query(collection(db, 'quotes'), limit(50))
          : query(
              collection(db, 'quotes'),
              where('clientId', '==', user.uid),
              limit(50)
            );
        const quoDocs = await getDocs(quoQuery);
        if (!quoDocs.empty) {
          const loadedQuotes: QuoteRequest[] = quoDocs.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              code: String(data.code || 'ORC-2026'),
              clientId: String(data.clientId || ''),
              clientName: String(data.clientName || ''),
              clientPhone: String(data.clientPhone || ''),
              serviceName: String(data.serviceName || ''),
              description: String(data.description || ''),
              address: String(data.address || ''),
              contactPeriod: (data.contactPeriod as ContactPeriod) || 'Manhã',
              photoUrls: [],
              photoCount: Number(data.photoCount || 0),
              status: (data.status as QuoteStatus) || 'Pendente',
              estimatedValue:
                typeof data.estimatedValue === 'number'
                  ? data.estimatedValue
                  : undefined,
              adminNotes: data.adminNotes ? String(data.adminNotes) : undefined,
              createdAtLabel: 'Recente',
            };
          });
          setQuotes((prev) => {
            const byId = new Map(prev.map((q) => [q.id, q]));
            loadedQuotes.forEach((q) => byId.set(q.id, q));
            return Array.from(byId.values());
          });
        }

        // Load notifications
        const notQuery = isUserAdmin
          ? query(collection(db, 'notifications'), limit(30))
          : query(
              collection(db, 'notifications'),
              where('userId', '==', user.uid),
              limit(30)
            );
        const notDocs = await getDocs(notQuery);
        if (!notDocs.empty) {
          const loadedNots: NotificationItem[] = notDocs.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || ''),
              title: String(data.title || ''),
              message: String(data.message || ''),
              type: (data.type as NotificationItem['type']) || 'system',
              read: Boolean(data.read),
              timeLabel: 'Recente',
            };
          });
          setNotifications(loadedNots);
        }
      } catch (err) {
        console.warn('Sincronização inicial Firestore:', err);
      }
    });

    return unsub;
  }, []);

  // Load public gallery & approved reviews on mount
  useEffect(() => {
    async function loadPublicData() {
      try {
        const galSnap = await getDocs(
          query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(24))
        );
        if (!galSnap.empty) {
          setGallery(
            galSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                title: String(data.title || ''),
                category: String(data.category || ''),
                mediaType: (data.mediaType as 'photo' | 'video') || 'photo',
                mediaUrl: String(data.mediaUrl || ''),
                authorId: String(data.authorId || ''),
              };
            })
          );
        }

        const revSnap = await getDocs(
          query(
            collection(db, 'reviews'),
            where('approved', '==', true),
            limit(20)
          )
        );
        if (!revSnap.empty) {
          setReviews(
            revSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                clientId: String(data.clientId || ''),
                clientName: String(data.clientName || ''),
                serviceName: String(data.serviceName || ''),
                rating: Number(data.rating || 5),
                comment: String(data.comment || ''),
                approved: true,
                dateLabel: String(data.dateLabel || 'Recente'),
              };
            })
          );
        }
      } catch {
        // Fallback smoothly to initial seeded content
      }
    }
    loadPublicData();
  }, []);

  const signInGoogle = useCallback(
    async (targetView: 'client-home' | 'admin' = 'client-home') => {
      try {
        const user = await loginWithGoogle();
        const isUserAdmin = user.email === ADMIN_EMAIL;
        setSessionMode(isUserAdmin ? 'admin' : 'client');
        showToast(
          `Bem-vindo(a), ${user.displayName || user.email}!`,
          'success'
        );
        if (targetView === 'admin' && isUserAdmin) {
          setView('admin');
        } else {
          setView(isUserAdmin && targetView === 'admin' ? 'admin' : 'client-home');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('popup-closed-by-user')) {
          showToast('Login cancelado. Você pode entrar usando o acesso rápido.', 'info');
        } else {
          showToast('Não foi possível conectar com o Google neste momento.', 'error');
        }
      }
    },
    [setView, showToast]
  );

  const signInDemoClient = useCallback(
    (customProfile?: Partial<UserProfile>) => {
      if (customProfile) {
        setProfile((prev) => ({
          ...prev,
          ...customProfile,
          role: 'client',
        }));
      }
      setSessionMode('client');
      showToast('Acesso realizado na Área do Cliente.', 'success');
      setView('client-home');
    },
    [setView, showToast]
  );

  const signInDemoAdmin = useCallback(() => {
    setSessionMode('admin');
    setAdminModule('dashboard');
    showToast('Bem-vindo ao Painel Administrativo, David.', 'success');
    setView('admin');
  }, [setView, showToast]);

  const signOutSession = useCallback(async () => {
    try {
      if (firebaseUser) {
        await logoutFirebase();
      }
    } catch {
      // ignore
    }
    setSessionMode('guest');
    showToast('Sessão encerrada com segurança.', 'info');
    setView('auth');
  }, [firebaseUser, setView, showToast]);

  const createAppointment = useCallback(
    async (payload: {
      serviceName: string;
      description: string;
      date: string;
      time: string;
      clientName?: string;
      clientAddress?: string;
      clientNeighborhood?: string;
      clientPhone?: string;
      status?: AppointmentStatus;
    }): Promise<boolean> => {
      // Conflict detection: prevent double-booking Pending/Confirmado/Em andamento at exact date+time
      const hasConflict = appointments.some(
        (a) =>
          a.date === payload.date &&
          a.time === payload.time &&
          (a.status === 'Pendente' ||
            a.status === 'Confirmado' ||
            a.status === 'Em andamento')
      );
      if (hasConflict) {
        showToast(
          `Conflito de horário: ${payload.date} às ${payload.time} já está reservado.`,
          'error'
        );
        return false;
      }

      if (availability.blockedDates.includes(payload.date)) {
        showToast(
          `A data ${payload.date} está bloqueada na agenda do David.`,
          'error'
        );
        return false;
      }

      const newId = `apt-${Date.now()}`;
      const clientId = firebaseUser?.uid || profile.uid;
      const clientAddress =
        payload.clientAddress ||
        `${profile.street}, ${profile.number} — ${profile.neighborhood}, ${profile.city}-${profile.state}`;

      const newApt: Appointment = {
        id: newId,
        clientId,
        clientName: (payload.clientName || profile.name).slice(0, 120),
        clientNeighborhood: (
          payload.clientNeighborhood || profile.neighborhood
        ).slice(0, 80),
        clientAddress: clientAddress.slice(0, 220),
        clientPhone: (payload.clientPhone || profile.whatsapp).slice(0, 30),
        serviceName: payload.serviceName.slice(0, 100),
        description: payload.description.slice(0, 800),
        date: payload.date,
        time: payload.time,
        status: payload.status || 'Pendente',
      };

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'appointments', newId), {
            clientId: newApt.clientId,
            clientName: newApt.clientName,
            clientNeighborhood: newApt.clientNeighborhood,
            clientAddress: newApt.clientAddress,
            clientPhone: newApt.clientPhone,
            serviceName: newApt.serviceName,
            description: newApt.description,
            date: newApt.date,
            time: newApt.time,
            status: newApt.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `appointments/${newId}`);
        }
      }

      setAppointments((prev) => [newApt, ...prev]);

      const notif: NotificationItem = {
        id: `not-${Date.now()}`,
        userId: clientId,
        title:
          newApt.status === 'Confirmado'
            ? 'Agendamento confirmado'
            : 'Solicitação de agendamento enviada',
        message: `${newApt.serviceName} para ${newApt.date} às ${newApt.time} (${newApt.status}).`,
        type: 'appointment',
        read: false,
        timeLabel: 'Agora',
      };
      setNotifications((prev) => [notif, ...prev]);

      showToast(
        `Agendamento ${newApt.date} às ${newApt.time} registrado com status ${newApt.status}.`,
        'success'
      );
      return true;
    },
    [appointments, availability.blockedDates, firebaseUser, profile, showToast]
  );

  const updateAppointmentStatus = useCallback(
    async (id: string, status: AppointmentStatus, price?: number) => {
      const target = appointments.find((a) => a.id === id);
      if (!target) return;

      if (firebaseUser?.emailVerified) {
        try {
          const ref = doc(db, 'appointments', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const updatePayload: Record<string, unknown> = {
              status,
              updatedAt: serverTimestamp(),
            };
            if (typeof price === 'number') {
              updatePayload.price = price;
            }
            await updateDoc(ref, updatePayload);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `appointments/${id}`);
        }
      }

      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, status, price: price ?? a.price }
            : a
        )
      );

      if (status === 'Concluído' && typeof price === 'number' && price > 0) {
        setFinancials((prev) => [
          {
            id: `fin-${Date.now()}`,
            title: `${target.serviceName} — ${target.clientName}`,
            category: 'receita',
            amount: price,
            dateLabel: target.date,
          },
          ...prev,
        ]);
      }

      const notif: NotificationItem = {
        id: `not-${Date.now()}`,
        userId: target.clientId,
        title: `Agendamento ${status.toLowerCase()}`,
        message: `Seu atendimento de ${target.serviceName} (${target.date} às ${target.time}) foi atualizado para: ${status}.`,
        type: 'appointment',
        read: false,
        timeLabel: 'Agora',
      };
      setNotifications((prev) => [notif, ...prev]);

      showToast(`Status atualizado para "${status}".`, 'success');
    },
    [appointments, firebaseUser, showToast]
  );

  const createQuote = useCallback(
    async (payload: {
      serviceName: string;
      description: string;
      address: string;
      contactPeriod: ContactPeriod;
      photoUrls: string[];
    }): Promise<QuoteRequest> => {
      const codeNum = 42 + quotes.length;
      const code = `ORC-2026-0${codeNum}`;
      const newId = `quo-${Date.now()}`;
      const clientId = firebaseUser?.uid || profile.uid;

      const newQuote: QuoteRequest = {
        id: newId,
        code,
        clientId,
        clientName: profile.name.slice(0, 120),
        clientPhone: profile.whatsapp.slice(0, 30),
        serviceName: payload.serviceName.slice(0, 100),
        description: payload.description.slice(0, 1000),
        address: payload.address.slice(0, 220),
        contactPeriod: payload.contactPeriod,
        photoUrls: payload.photoUrls,
        photoCount: Math.min(payload.photoUrls.length, 10),
        status: 'Pendente',
        createdAtLabel: 'Agora',
      };

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'quotes', newId), {
            code: newQuote.code,
            clientId: newQuote.clientId,
            clientName: newQuote.clientName,
            clientPhone: newQuote.clientPhone,
            serviceName: newQuote.serviceName,
            description: newQuote.description,
            address: newQuote.address,
            contactPeriod: newQuote.contactPeriod,
            photoCount: newQuote.photoCount,
            status: 'Pendente',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `quotes/${newId}`);
        }
      }

      setQuotes((prev) => [newQuote, ...prev]);
      setNotifications((prev) => [
        {
          id: `not-${Date.now()}`,
          userId: clientId,
          title: 'Orçamento recebido',
          message: `Sua solicitação ${code} (${newQuote.serviceName}) foi enviada para análise do David.`,
          type: 'quote',
          read: false,
          timeLabel: 'Agora',
        },
        ...prev,
      ]);

      showToast(`Pedido ${code} enviado para análise do David.`, 'success');
      return newQuote;
    },
    [firebaseUser, profile, quotes.length, showToast]
  );

  const updateQuoteAdmin = useCallback(
    async (
      id: string,
      status: QuoteStatus,
      estimatedValue?: number,
      adminNotes?: string
    ) => {
      const target = quotes.find((q) => q.id === id);
      if (!target) return;

      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          const ref = doc(db, 'quotes', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              status,
              ...(typeof estimatedValue === 'number' ? { estimatedValue } : {}),
              ...(adminNotes ? { adminNotes: adminNotes.slice(0, 600) } : {}),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `quotes/${id}`);
        }
      }

      setQuotes((prev) =>
        prev.map((q) =>
          q.id === id
            ? {
                ...q,
                status,
                estimatedValue: estimatedValue ?? q.estimatedValue,
                adminNotes: adminNotes ?? q.adminNotes,
              }
            : q
        )
      );

      setNotifications((prev) => [
        {
          id: `not-${Date.now()}`,
          userId: target.clientId,
          title: `Orçamento ${target.code} atualizado`,
          message:
            typeof estimatedValue === 'number'
              ? `O David informou o valor estimado de R$ ${estimatedValue.toFixed(2).replace('.', ',')} para ${target.serviceName}.`
              : `Status atualizado para: ${status}.`,
          type: 'quote',
          read: false,
          timeLabel: 'Agora',
        },
        ...prev,
      ]);

      showToast(`Orçamento ${target.code} atualizado.`, 'success');
    },
    [firebaseUser, isAdminUser, quotes, showToast]
  );

  const respondQuoteClient = useCallback(
    async (id: string, approve: boolean) => {
      const nextStatus: QuoteStatus = approve ? 'Aprovado' : 'Recusado';
      if (firebaseUser?.emailVerified) {
        try {
          const ref = doc(db, 'quotes', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              status: nextStatus,
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `quotes/${id}`);
        }
      }

      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status: nextStatus } : q))
      );
      showToast(
        approve
          ? 'Orçamento aprovado! Você já pode agendar o atendimento.'
          : 'Orçamento recusado.',
        approve ? 'success' : 'info'
      );
    },
    [firebaseUser, showToast]
  );

  const addGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'id' | 'authorId'>) => {
      const newId = `gal-${Date.now()}`;
      const authorId = firebaseUser?.uid || 'admin';
      const created: GalleryItem = {
        ...item,
        id: newId,
        authorId,
      };

      if (firebaseUser?.emailVerified && isAdminUser && !item.mediaUrl.startsWith('blob:')) {
        try {
          await setDoc(doc(db, 'gallery', newId), {
            title: created.title.slice(0, 120),
            category: created.category.slice(0, 60),
            mediaType: created.mediaType,
            mediaUrl: created.mediaUrl.slice(0, 1000),
            authorId,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `gallery/${newId}`);
        }
      }

      setGallery((prev) => [created, ...prev]);
      showToast('Item publicado na galeria de trabalhos.', 'success');
    },
    [firebaseUser, isAdminUser, showToast]
  );

  const updateGalleryTitle = useCallback(
    async (id: string, title: string) => {
      const trimmed = title.trim().slice(0, 120);
      if (!trimmed) return;
      setGallery((prev) =>
        prev.map((g) => (g.id === id ? { ...g, title: trimmed } : g))
      );
      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          const ref = doc(db, 'gallery', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, { title: trimmed });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `gallery/${id}`);
        }
      }
    },
    [firebaseUser, isAdminUser]
  );

  const removeGalleryItem = useCallback(
    async (id: string) => {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          const ref = doc(db, 'gallery', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await deleteDoc(ref);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `gallery/${id}`);
        }
      }
      showToast('Item removido da galeria.', 'info');
    },
    [firebaseUser, isAdminUser, showToast]
  );

  const submitReview = useCallback(
    async (payload: {
      serviceName: string;
      rating: number;
      comment: string;
    }) => {
      const newId = `rev-${Date.now()}`;
      const clientId = firebaseUser?.uid || profile.uid;
      const review: ReviewItem = {
        id: newId,
        clientId,
        clientName: profile.name.slice(0, 100),
        serviceName: payload.serviceName.slice(0, 100),
        rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
        comment: payload.comment.slice(0, 500),
        approved: false,
        dateLabel: '17/12/2026',
      };

      if (firebaseUser?.emailVerified) {
        try {
          await setDoc(doc(db, 'reviews', newId), {
            clientId: review.clientId,
            clientName: review.clientName,
            serviceName: review.serviceName,
            rating: review.rating,
            comment: review.comment,
            approved: false,
            dateLabel: review.dateLabel,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `reviews/${newId}`);
        }
      }

      setReviews((prev) => [review, ...prev]);
      showToast(
        'Avaliação enviada! Ela será exibida após aprovação administrativa.',
        'success'
      );
    },
    [firebaseUser, profile, showToast]
  );

  const toggleReviewApproval = useCallback(
    async (id: string, approved: boolean) => {
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, approved } : r))
      );
      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          const ref = doc(db, 'reviews', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, { approved });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
        }
      }
      showToast(
        approved ? 'Avaliação publicada no site.' : 'Avaliação ocultada.',
        'success'
      );
    },
    [firebaseUser, isAdminUser, showToast]
  );

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      setProfile((prev) => {
        const merged = { ...prev, ...updates };
        return merged;
      });
      if (firebaseUser?.emailVerified) {
        try {
          const ref = doc(db, 'users', firebaseUser.uid);
          await updateDoc(ref, {
            ...(updates.name ? { name: updates.name.slice(0, 120) } : {}),
            ...(updates.whatsapp
              ? { whatsapp: updates.whatsapp.slice(0, 30) }
              : {}),
            ...(updates.phone !== undefined
              ? { phone: updates.phone.slice(0, 30) }
              : {}),
            ...(updates.street ? { street: updates.street.slice(0, 160) } : {}),
            ...(updates.number ? { number: updates.number.slice(0, 20) } : {}),
            ...(updates.neighborhood
              ? { neighborhood: updates.neighborhood.slice(0, 80) }
              : {}),
            ...(updates.pushEnabled !== undefined
              ? { pushEnabled: updates.pushEnabled }
              : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `users/${firebaseUser.uid}`
          );
        }
      }
      showToast('Dados cadastrais atualizados com sucesso.', 'success');
    },
    [firebaseUser, showToast]
  );

  const requestAccountDeletion = useCallback(async () => {
    if (firebaseUser?.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid));
        await logoutFirebase();
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${firebaseUser.uid}`
        );
      }
    }
    setProfile(DEFAULT_USER_PROFILE);
    setSessionMode('guest');
    showToast(
      'Solicitação de exclusão LGPD registrada e sessão encerrada.',
      'info'
    );
    setView('site');
  }, [firebaseUser, setView, showToast]);

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      if (firebaseUser?.emailVerified) {
        try {
          const ref = doc(db, 'notifications', id);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, { read: true });
          }
        } catch {
          // ignore if local seed
        }
      }
    },
    [firebaseUser]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('Todas as notificações marcadas como lidas.', 'info');
  }, [showToast]);

  const updateAvailability = useCallback(
    async (next: AvailabilityConfig) => {
      setAvailability(next);
      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          await setDoc(doc(db, 'settings', 'availability'), {
            weekdaysLabel: next.weekdaysLabel.slice(0, 60),
            lunchLabel: next.lunchLabel.slice(0, 60),
            saturdayLabel: next.saturdayLabel.slice(0, 60),
            sundayLabel: next.sundayLabel.slice(0, 60),
            blockedDates: next.blockedDates.slice(0, 60),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            'settings/availability'
          );
        }
      }
      showToast('Disponibilidade e bloqueios atualizados.', 'success');
    },
    [firebaseUser, isAdminUser, showToast]
  );

  const toggleBlockedDate = useCallback(
    async (dateStr: string) => {
      const exists = availability.blockedDates.includes(dateStr);
      const nextBlocked = exists
        ? availability.blockedDates.filter((d) => d !== dateStr)
        : [...availability.blockedDates, dateStr];
      await updateAvailability({
        ...availability,
        blockedDates: nextBlocked,
      });
    },
    [availability, updateAvailability]
  );

  const addFinancialEntry = useCallback(
    async (entry: Omit<FinancialEntry, 'id'>) => {
      const newId = `fin-${Date.now()}`;
      const full: FinancialEntry = { ...entry, id: newId };
      if (firebaseUser?.emailVerified && isAdminUser) {
        try {
          await setDoc(doc(db, 'financials', newId), {
            title: full.title.slice(0, 140),
            category: full.category,
            amount: full.amount,
            dateLabel: full.dateLabel.slice(0, 30),
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `financials/${newId}`);
        }
      }
      setFinancials((prev) => [full, ...prev]);
      showToast('Lançamento financeiro registrado.', 'success');
    },
    [firebaseUser, isAdminUser, showToast]
  );

  const toggleServiceActive = useCallback(
    (id: string) => {
      setServices((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
      );
      showToast('Status do serviço atualizado.', 'info');
    },
    [showToast]
  );

  const value: AppContextValue = {
    view,
    setView,
    profileTab,
    setProfileTab,
    adminModule,
    setAdminModule,
    preselectedService,
    setPreselectedService,
    authReady,
    firebaseUser,
    sessionMode,
    isAdminUser,
    profile,
    appointments,
    quotes,
    notifications,
    gallery,
    reviews,
    availability,
    financials,
    services,
    clients,
    toast,
    showToast,
    clearToast,
    signInGoogle,
    signInDemoClient,
    signInDemoAdmin,
    signOutSession,
    createAppointment,
    updateAppointmentStatus,
    createQuote,
    updateQuoteAdmin,
    respondQuoteClient,
    addGalleryItem,
    updateGalleryTitle,
    removeGalleryItem,
    submitReview,
    toggleReviewApproval,
    updateProfile,
    requestAccountDeletion,
    markNotificationRead,
    markAllNotificationsRead,
    updateAvailability,
    toggleBlockedDate,
    addFinancialEntry,
    toggleServiceActive,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp deve ser usado dentro de AppProvider');
  }
  return ctx;
}

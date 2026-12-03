import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabase';

const darkColors = {
  background: '#0C0912',
  surface: '#15111C',
  surfaceLight: '#211A2B',
  border: '#342A40',
  text: '#F6F2F9',
  muted: '#A59CAB',
  imageText: '#F6F2F9',
  placeholder: '#766C80',
  fieldLabel: '#B4A9BB',
  authProviderNotice: '#82788A',
  greenAccent: '#A8E66D',
  purple: '#823FEF',
  purpleSurface: '#1E1929',
  purpleBorder: '#403451',
  purpleSoft: '#302640',
  purpleMuted: '#B4A0C7',
  chartTrack: '#342C3B',
  danger: '#E7978D',
};

type ThemeColors = typeof darkColors;
type ThemeContextValue = {
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (language: Language) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
};

const lightColors: ThemeColors = {
  background: '#F7F5FA',
  surface: '#FFFFFF',
  surfaceLight: '#F0ECF5',
  border: '#E3DDEB',
  text: '#211A29',
  muted: '#655B70',
  imageText: '#F6F2F9',
  placeholder: '#655B70',
  fieldLabel: '#5E5467',
  authProviderNotice: '#655B70',
  greenAccent: '#477B26',
  purple: '#823FEF',
  purpleSurface: '#F0E9FC',
  purpleBorder: '#DED0F4',
  purpleSoft: '#EAE0FA',
  purpleMuted: '#72588F',
  chartTrack: '#E9E3EF',
  danger: '#B5473B',
};

const ThemeContext = createContext<ThemeContextValue>({
  colors: darkColors,
  isDark: true,
  toggleTheme: () => {},
  language: 'es',
  setLanguage: () => {},
  notificationsEnabled: true,
  setNotificationsEnabled: () => {},
});

function useAppTheme() {
  const theme = useContext(ThemeContext);
  const styles = useMemo(() => createStyles(theme.colors), [theme.colors]);
  const t = (key: TranslationKey) => translate(theme.language, key);
  return { ...theme, styles, t };
}

const heroImage =
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85';
const classImage =
  'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=500&q=80';
const supportWhatsAppNumber = '584125898964';
const supportWhatsAppDisplay = '+58 412 589 8964';

type TabId =
  | 'home'
  | 'classes'
  | 'training'
  | 'profile'
  | 'preferences'
  | 'editProfile'
  | 'plans'
  | 'support'
  | 'payment';
type AuthMode = 'welcome' | 'login' | 'register';
type AuthCredentials = {
  mode: 'login' | 'register';
  fullName: string;
  email: string;
  password: string;
};
type Language = 'es' | 'en';
type IconName = keyof typeof Ionicons.glyphMap;

const translations = {
  es: {
    navHome: 'Inicio',
    navClasses: 'Clases',
    navTraining: 'Rutinas',
    navPlans: 'Planes',
    navProfile: 'Perfil',
    back: 'Volver',
    switchToLight: 'Activar modo claro',
    switchToDark: 'Activar modo oscuro',
    welcomeTag: 'TU MEJOR VERSIÓN EMPIEZA AQUÍ',
    welcomeTitle: 'Entrena con\nintención',
    welcomeDescription: 'Un espacio para moverte, crecer y sentirte mejor. A tu ritmo.',
    createAccount: 'Crear cuenta',
    haveAccount: '¿Ya tienes una cuenta?',
    signIn: 'Inicia sesión',
    registerEyebrow: 'EMPIEZA HOY',
    loginEyebrow: 'QUÉ BUENO VERTE',
    registerTitle: 'Crea tu cuenta',
    loginTitle: 'Bienvenido de vuelta',
    registerSubtitle: 'Únete a Stargym y entrena a tu manera.',
    loginSubtitle: 'Inicia sesión para continuar tu progreso.',
    name: 'NOMBRE',
    email: 'CORREO ELECTRÓNICO',
    password: 'CONTRASEÑA',
    confirmPassword: 'CONFIRMAR CONTRASEÑA',
    yourName: 'Tu nombre',
    emailPlaceholder: 'nombre@correo.com',
    passwordHint: 'Mínimo 8 caracteres',
    passwordPlaceholder: 'Tu contraseña',
    repeatPassword: 'Repite tu contraseña',
    nameRequired: 'Escribe tu nombre para continuar.',
    invalidEmail: 'Introduce un correo electrónico válido.',
    passwordMin: 'La contraseña debe tener al menos 8 caracteres.',
    passwordRequired: 'Escribe tu contraseña.',
    passwordMismatch: 'Las contraseñas no coinciden.',
    authError: 'No se pudo completar el acceso',
    authErrorFallback: 'Inténtalo de nuevo.',
    authSubmitting: 'Conectando...',
    emailConfirmationTitle: 'Revisa tu correo',
    emailConfirmationMessage: 'Te enviamos un enlace para confirmar tu cuenta. Después podrás iniciar sesión.',
    signOutError: 'No se pudo cerrar la sesión',
    createAccountAction: 'Crear cuenta',
    signInAction: 'Iniciar sesión',
    noAccount: '¿Aún no tienes cuenta?',
    authProviderNotice: 'AUTENTICACIÓN CON SUPABASE',
    homeEyebrow: 'TU ESPACIO, TU RITMO',
    hello: 'Hola',
    homeSubtitle: '¿Listo para darlo todo hoy?',
    workoutToday: 'TU ENTRENAMIENTO DE HOY',
    workoutTitle: 'Un paso más\ncerca de tu meta.',
    viewWorkout: 'Ver entrenamiento',
    membership: 'MEMBRESÍA',
    membershipBlack: 'Stargym Black',
    viewPass: 'Ver pase de acceso',
    passTitle: 'Tu pase Stargym',
    passDetails: 'Membresía activa · Acceso ilimitado',
    yourWeek: 'Tu semana',
    consistency: 'La constancia se nota.',
    days: 'DÍAS',
    streak: '3 semanas en racha',
    nextClass: 'Próxima clase',
    goodPlan: 'Un buen plan empieza aquí.',
    viewAll: 'Ver todas',
    reserveClass: 'Reservar',
    classesLoading: 'Cargando clases...',
    classesLoadFailed: 'No pudimos cargar las clases.',
    classesEmpty: 'No hay clases próximas disponibles.',
    classCoachPending: 'Instructor por confirmar',
    reservationFailed: 'No se pudo reservar la clase',
    reservationDuplicate: 'Ya tienes una reserva para esta clase.',
    reservationFull: 'Esta clase ya no tiene cupos disponibles.',
    reservationUnavailable: 'Esta clase ya no está disponible para reserva.',
    reservationErrorDetails: 'Inténtalo de nuevo más tarde.',
    withCamila: 'con Camila R.',
    withAndres: 'con Andrés M.',
    withLucia: 'con Lucía P.',
    today: 'Hoy',
    moveYourWay: 'MUÉVETE A TU MANERA',
    classesTitle: 'Clases',
    classesSubtitle: 'Encuentra tu energía y reserva tu lugar.',
    todaySchedule: 'CLASES DISPONIBLES',
    comingSoon: 'Próximas clases',
    goodDay: 'HOY ES UN BUEN DÍA',
    routinesTitle: 'Rutinas',
    routinesSubtitle: 'Entrena a tu ritmo, avanza a tu manera.',
    todaysPlan: 'PLAN DE HOY',
    fullBody: 'Full body\nfuerza y control.',
    intermediateWorkout: '45 min  ·  Nivel intermedio',
    progress: 'Tu progreso',
    workouts: 'Entrenamientos',
    thisMonth: 'Este mes',
    yourAccount: 'TU CUENTA',
    memberSince: 'Socio desde enero de 2024',
    activeMembership: 'MEMBRESÍA ACTIVA',
    preferences: 'Preferencias',
    helpSupport: 'Ayuda y soporte',
    supportSubtitle: 'Estamos para ayudarte con tu experiencia en Stargym.',
    whatsappTitle: 'Atención por WhatsApp',
    whatsappDescription: 'Escríbenos y te ayudaremos con tus consultas.',
    whatsappCta: 'Escribir por WhatsApp',
    whatsappMessage: 'Hola, necesito ayuda con mi membresía de Stargym.',
    whatsappUnavailable: 'No se pudo abrir WhatsApp',
    whatsappErrorDetails: 'Inténtalo de nuevo o escríbenos al número indicado.',
    signOut: 'Cerrar sesión',
    preferencesTitle: 'Preferencias',
    appearance: 'Apariencia',
    appearanceDescription: 'Elige cómo se ve Stargym.',
    lightMode: 'Claro',
    darkMode: 'Oscuro',
    notifications: 'Notificaciones',
    notificationsDescription: 'Mostrar avisos y recordatorios.',
    language: 'Idioma',
    spanish: 'Español',
    english: 'English',
    profileInformation: 'Datos del perfil',
    editProfile: 'Editar perfil',
    profileDescription: 'Actualiza tu nombre y correo.',
    saveChanges: 'Guardar cambios',
    saved: 'Cambios guardados',
    savedDescription: 'Tu perfil se actualizó en esta sesión.',
    notificationDisabled: 'Notificaciones desactivadas',
    noNewNotifications: 'No tienes notificaciones nuevas.',
    reserved: '¡Plaza reservada!',
    reservationFor: 'Tu lugar en',
    reservationConfirmed: 'está confirmado.',
    todayLabel: 'HOY',
    workoutsShort: 'min',
    plansEyebrow: 'ENCUENTRA TU MEMBRESÍA',
    plansTitle: 'Planes',
    plansSubtitle: 'Elige el ritmo que mejor se adapta a ti.',
    plansLoading: 'Cargando planes...',
    plansLoadFailed: 'No pudimos cargar los planes.',
    plansEmpty: 'Aún no hay planes publicados.',
    plansEmptyDetails: 'Los planes oficiales aparecerán aquí cuando Stargym los publique.',
    retry: 'Reintentar',
    perMonth: '/ mes',
    perYear: '/ año',
    choosePlan: 'Continuar al pago',
    paymentTitle: 'Pago Móvil',
    paymentPlanLabel: 'PLAN SELECCIONADO',
    paymentInstructionsTitle: 'Datos para pagar',
    paymentBank: 'Banco',
    paymentRecipient: 'Titular',
    paymentPhone: 'Teléfono',
    paymentIdentity: 'Cédula / RIF',
    paymentInstructions: 'Instrucciones',
    paymentNotConfigured: 'Pago Móvil aún no está configurado.',
    paymentNotConfiguredDetails: 'Los datos de pago aparecerán aquí cuando Stargym los configure.',
    paymentLoadError: 'No pudimos cargar los datos de pago.',
    paymentAmountLabel: 'MONTO EN BOLÍVARES',
    paymentRateLabel: 'Tasa BCV aplicada',
    paymentRateMissing: 'La tasa BCV no está configurada. No podemos calcular el monto en bolívares.',
    paymentCurrencyNotice: 'El plan conserva su precio en USD; el equivalente usa la tasa BCV configurada. Esta pantalla no procesa ni confirma pagos.',
    paymentWhatsAppDescription: 'Se abrirá WhatsApp con los datos del plan. Adjunta allí la imagen o archivo del comprobante.',
    paymentWhatsAppCta: 'Enviar comprobante por WhatsApp',
    paymentWhatsAppIntro: 'Hola, adjunto el comprobante de Pago Móvil de mi plan Stargym.',
    paymentWhatsAppPlan: 'Plan',
    paymentWhatsAppUsd: 'Precio del plan',
    paymentWhatsAppVes: 'Monto en bolívares',
    paymentWhatsAppRate: 'Tasa BCV',
    paymentWhatsAppProof: 'Por favor, verifiquen el pago.',
  },
  en: {
    navHome: 'Home',
    navClasses: 'Classes',
    navTraining: 'Workouts',
    navPlans: 'Plans',
    navProfile: 'Profile',
    back: 'Back',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    welcomeTag: 'YOUR BEST SELF STARTS HERE',
    welcomeTitle: 'Train with\npurpose',
    welcomeDescription: 'A space to move, grow, and feel better. At your own pace.',
    createAccount: 'Create account',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in',
    registerEyebrow: 'START TODAY',
    loginEyebrow: 'WELCOME BACK',
    registerTitle: 'Create your account',
    loginTitle: 'Welcome back',
    registerSubtitle: 'Join Stargym and train your way.',
    loginSubtitle: 'Sign in to keep your progress going.',
    name: 'NAME',
    email: 'EMAIL ADDRESS',
    password: 'PASSWORD',
    confirmPassword: 'CONFIRM PASSWORD',
    yourName: 'Your name',
    emailPlaceholder: 'name@email.com',
    passwordHint: 'At least 8 characters',
    passwordPlaceholder: 'Your password',
    repeatPassword: 'Repeat your password',
    nameRequired: 'Enter your name to continue.',
    invalidEmail: 'Enter a valid email address.',
    passwordMin: 'Password must be at least 8 characters.',
    passwordRequired: 'Enter your password.',
    passwordMismatch: 'Passwords do not match.',
    authError: 'Could not complete sign-in',
    authErrorFallback: 'Please try again.',
    authSubmitting: 'Connecting...',
    emailConfirmationTitle: 'Check your email',
    emailConfirmationMessage: 'We sent you a link to confirm your account. You can sign in after confirming.',
    signOutError: 'Could not sign out',
    createAccountAction: 'Create account',
    signInAction: 'Sign in',
    noAccount: "Don't have an account yet?",
    authProviderNotice: 'SIGN-IN POWERED BY SUPABASE',
    homeEyebrow: 'YOUR SPACE, YOUR PACE',
    hello: 'Hello',
    homeSubtitle: 'Ready to give it your all today?',
    workoutToday: "TODAY'S WORKOUT",
    workoutTitle: 'One step closer\nto your goal.',
    viewWorkout: 'View workout',
    membership: 'MEMBERSHIP',
    membershipBlack: 'Stargym Black',
    viewPass: 'View access pass',
    passTitle: 'Your Stargym pass',
    passDetails: 'Active membership · Unlimited access',
    yourWeek: 'Your week',
    consistency: 'Consistency adds up.',
    days: 'DAYS',
    streak: '3-week streak',
    nextClass: 'Next class',
    goodPlan: 'A good plan starts here.',
    viewAll: 'View all',
    reserveClass: 'Reserve',
    classesLoading: 'Loading classes...',
    classesLoadFailed: "We couldn't load the classes.",
    classesEmpty: 'No upcoming classes are available.',
    classCoachPending: 'Coach to be confirmed',
    reservationFailed: "Couldn't reserve the class",
    reservationDuplicate: 'You already have a reservation for this class.',
    reservationFull: 'This class no longer has any spots available.',
    reservationUnavailable: 'This class is no longer available for booking.',
    reservationErrorDetails: 'Please try again later.',
    withCamila: 'with Camila R.',
    withAndres: 'with Andrés M.',
    withLucia: 'with Lucía P.',
    today: 'Today',
    moveYourWay: 'MOVE YOUR WAY',
    classesTitle: 'Classes',
    classesSubtitle: 'Find your energy and save your spot.',
    todaySchedule: 'AVAILABLE CLASSES',
    comingSoon: 'Upcoming classes',
    goodDay: 'TODAY IS A GOOD DAY',
    routinesTitle: 'Workouts',
    routinesSubtitle: 'Train at your pace. Progress your way.',
    todaysPlan: "TODAY'S PLAN",
    fullBody: 'Full body\nstrength & control.',
    intermediateWorkout: '45 min  ·  Intermediate',
    progress: 'Your progress',
    workouts: 'Workouts',
    thisMonth: 'This month',
    yourAccount: 'YOUR ACCOUNT',
    memberSince: 'Member since January 2024',
    activeMembership: 'ACTIVE MEMBERSHIP',
    preferences: 'Preferences',
    helpSupport: 'Help & support',
    supportSubtitle: 'We are here to help with your Stargym experience.',
    whatsappTitle: 'WhatsApp support',
    whatsappDescription: 'Send us a message and we will help with your questions.',
    whatsappCta: 'Message us on WhatsApp',
    whatsappMessage: 'Hi, I need help with my Stargym membership.',
    whatsappUnavailable: 'Could not open WhatsApp',
    whatsappErrorDetails: 'Please try again or message us at the number shown.',
    signOut: 'Sign out',
    preferencesTitle: 'Preferences',
    appearance: 'Appearance',
    appearanceDescription: 'Choose how Stargym looks.',
    lightMode: 'Light',
    darkMode: 'Dark',
    notifications: 'Notifications',
    notificationsDescription: 'Show alerts and reminders.',
    language: 'Language',
    spanish: 'Español',
    english: 'English',
    profileInformation: 'Profile details',
    editProfile: 'Edit profile',
    profileDescription: 'Update your name and email.',
    saveChanges: 'Save changes',
    saved: 'Changes saved',
    savedDescription: 'Your profile was updated for this session.',
    notificationDisabled: 'Notifications are off',
    noNewNotifications: 'You have no new notifications.',
    reserved: 'Spot reserved!',
    reservationFor: 'Your spot in',
    reservationConfirmed: 'is confirmed.',
    todayLabel: 'TODAY',
    workoutsShort: 'min',
    plansEyebrow: 'FIND YOUR MEMBERSHIP',
    plansTitle: 'Plans',
    plansSubtitle: 'Choose the pace that works for you.',
    plansLoading: 'Loading plans...',
    plansLoadFailed: "We couldn't load the plans.",
    plansEmpty: 'No plans are published yet.',
    plansEmptyDetails: 'Official plans will appear here once Stargym publishes them.',
    retry: 'Try again',
    perMonth: '/ month',
    perYear: '/ year',
    choosePlan: 'Continue to payment',
    paymentTitle: 'Mobile payment',
    paymentPlanLabel: 'SELECTED PLAN',
    paymentInstructionsTitle: 'Payment details',
    paymentBank: 'Bank',
    paymentRecipient: 'Account holder',
    paymentPhone: 'Phone',
    paymentIdentity: 'ID / Tax ID',
    paymentInstructions: 'Instructions',
    paymentNotConfigured: 'Mobile payment is not set up yet.',
    paymentNotConfiguredDetails: 'Stargym payment details will appear here once configured.',
    paymentLoadError: "We couldn't load the payment details.",
    paymentAmountLabel: 'AMOUNT IN BOLIVARS',
    paymentRateLabel: 'BCV rate applied',
    paymentRateMissing: 'The BCV rate is not configured, so we cannot calculate the amount in bolivars.',
    paymentCurrencyNotice: 'The plan remains priced in USD; the equivalent uses Stargym’s configured BCV rate. This screen does not process or confirm payments.',
    paymentWhatsAppDescription: 'WhatsApp will open with the plan details. Attach the receipt image or file there.',
    paymentWhatsAppCta: 'Send receipt via WhatsApp',
    paymentWhatsAppIntro: 'Hi, I am attaching my mobile payment receipt for my Stargym plan.',
    paymentWhatsAppPlan: 'Plan',
    paymentWhatsAppUsd: 'Plan price',
    paymentWhatsAppVes: 'Amount in bolivars',
    paymentWhatsAppRate: 'BCV rate',
    paymentWhatsAppProof: 'Please verify the payment.',
  },
} as const;

type TranslationKey = keyof typeof translations.es;

function translate(language: Language, key: TranslationKey) {
  return translations[language][key];
}

const tabs: { id: TabId; label: TranslationKey; icon: IconName }[] = [
  { id: 'home', label: 'navHome', icon: 'home-outline' },
  { id: 'classes', label: 'navClasses', icon: 'calendar-outline' },
  { id: 'training', label: 'navTraining', icon: 'barbell-outline' },
  { id: 'plans', label: 'navPlans', icon: 'pricetag-outline' },
  { id: 'profile', label: 'navProfile', icon: 'person-outline' },
];

type MembershipPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingPeriod: string;
  benefits: string[];
};

type GymClass = {
  id: string;
  name: string;
  coachName: string;
  startsAt: string;
  durationMinutes: number;
};

type ReservationNotice = {
  title: string;
  message: string;
  kind: 'success' | 'error';
};

type MobilePaymentSettings = {
  bankName: string;
  bankCode: string;
  accountHolder: string;
  phoneNumber: string;
  identityNumber: string;
  instructions: string;
  usdToVesRate: number | null;
};

function parseMembershipPlan(value: unknown): MembershipPlan {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Membership plan data is not an object.');
  }

  const row = value as Record<string, unknown>;
  const price =
    typeof row.price === 'number'
      ? row.price
      : typeof row.price === 'string'
        ? Number(row.price)
        : Number.NaN;
  const benefits = row.benefits;

  if (
    typeof row.id !== 'string' ||
    typeof row.name !== 'string' ||
    typeof row.description !== 'string' ||
    !Number.isFinite(price) ||
    typeof row.currency !== 'string' ||
    typeof row.billing_period !== 'string' ||
    !Array.isArray(benefits) ||
    !benefits.every((benefit): benefit is string => typeof benefit === 'string')
  ) {
    throw new Error('Membership plan data has an invalid shape.');
  }

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price,
    currency: row.currency,
    billingPeriod: row.billing_period,
    benefits,
  };
}

function parseMobilePaymentSettings(value: unknown): MobilePaymentSettings {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Mobile payment settings are not an object.');
  }

  const row = value as Record<string, unknown>;
  const rateValue = row.usd_to_ves_rate;
  const usdToVesRate =
    typeof rateValue === 'number'
      ? rateValue
      : typeof rateValue === 'string'
        ? Number(rateValue)
        : null;
  if (
    typeof row.bank_name !== 'string' ||
    typeof row.bank_code !== 'string' ||
    typeof row.account_holder !== 'string' ||
    typeof row.phone_number !== 'string' ||
    typeof row.identity_number !== 'string' ||
    typeof row.instructions !== 'string' ||
    (usdToVesRate !== null && (!Number.isFinite(usdToVesRate) || usdToVesRate <= 0))
  ) {
    throw new Error('Mobile payment settings have an invalid shape.');
  }

  return {
    bankName: row.bank_name,
    bankCode: row.bank_code,
    accountHolder: row.account_holder,
    phoneNumber: row.phone_number,
    identityNumber: row.identity_number,
    instructions: row.instructions,
    usdToVesRate,
  };
}

function parseGymClass(value: unknown): GymClass {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Class data is not an object.');
  }

  const row = value as Record<string, unknown>;
  if (
    typeof row.id !== 'string' ||
    typeof row.name !== 'string' ||
    typeof row.coach_name !== 'string' ||
    typeof row.starts_at !== 'string' ||
    Number.isNaN(Date.parse(row.starts_at)) ||
    typeof row.duration_minutes !== 'number'
  ) {
    throw new Error('Class data has an invalid shape.');
  }

  return {
    id: row.id,
    name: row.name,
    coachName: row.coach_name,
    startsAt: row.starts_at,
    durationMinutes: row.duration_minutes,
  };
}

function useUpcomingClasses() {
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadClasses = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('classes')
          .select('id, name, coach_name, starts_at, duration_minutes')
          .eq('is_active', true)
          .gt('starts_at', new Date().toISOString())
          .order('starts_at', { ascending: true });

        if (error) throw error;

        const rows: unknown[] = data ?? [];
        const upcomingClasses = rows.map(parseGymClass);
        if (isMounted) setClasses(upcomingClasses);
      } catch (error) {
        console.error('Unable to load Stargym classes.', error);
        if (isMounted) setHasLoadError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadClasses();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setHasLoadError(false);
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  return { classes, isLoading, hasLoadError, retryLoad };
}

function useReserveClass() {
  const { t } = useAppTheme();
  const [bookingClassId, setBookingClassId] = useState<string | null>(null);
  const [notice, setNotice] = useState<ReservationNotice | null>(null);

  useEffect(() => {
    if (!notice) return;

    const timeoutId = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timeoutId);
  }, [notice]);

  const reserveClass = async (gymClass: GymClass) => {
    if (bookingClassId) return;

    setBookingClassId(gymClass.id);
    try {
      const { error } = await getSupabaseClient().rpc('reserve_class', {
        p_class_id: gymClass.id,
      });

      if (error) {
        if (error.code === '23505') {
          setNotice({
            title: t('reservationFailed'),
            message: t('reservationDuplicate'),
            kind: 'error',
          });
          return;
        }

        const message = error.message.toLowerCase();
        if (message.includes('full')) {
          setNotice({
            title: t('reservationFailed'),
            message: t('reservationFull'),
            kind: 'error',
          });
          return;
        }
        if (message.includes('unavailable')) {
          setNotice({
            title: t('reservationFailed'),
            message: t('reservationUnavailable'),
            kind: 'error',
          });
          return;
        }

        throw error;
      }

      setNotice({
        title: t('reserved'),
        message: `${t('reservationFor')} ${gymClass.name} ${t('reservationConfirmed')}`,
        kind: 'success',
      });
    } catch (error) {
      console.error('Unable to reserve Stargym class.', error);
      setNotice({
        title: t('reservationFailed'),
        message: t('reservationErrorDetails'),
        kind: 'error',
      });
    } finally {
      setBookingClassId(null);
    }
  };

  return { bookingClassId, notice, reserveClass };
}

function ReservationNoticeBanner({ notice }: { notice: ReservationNotice | null }) {
  const { colors, styles } = useAppTheme();
  if (!notice) return null;

  const isError = notice.kind === 'error';
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${notice.title}. ${notice.message}`}
      style={[
        styles.reservationNotice,
        isError && styles.reservationNoticeError,
      ]}
    >
      <View style={styles.reservationNoticeIcon}>
        <Ionicons
          name={isError ? 'alert-circle-outline' : 'checkmark-circle-outline'}
          size={19}
          color={isError ? colors.danger : colors.greenAccent}
        />
      </View>
      <View style={styles.reservationNoticeCopy}>
        <Text style={styles.reservationNoticeTitle}>{notice.title}</Text>
        <Text style={styles.reservationNoticeMessage}>{notice.message}</Text>
      </View>
    </View>
  );
}

function formatClassSchedule(
  gymClass: GymClass,
  language: string,
  minuteLabel: string,
) {
  const startsAt = new Date(gymClass.startsAt);
  const formattedStart = new Intl.DateTimeFormat(language === 'es' ? 'es-VE' : 'en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(startsAt);

  return `${formattedStart} · ${gymClass.durationMinutes} ${minuteLabel}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [authenticated, setAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [authMode, setAuthMode] = useState<AuthMode>('welcome');
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [language, setLanguage] = useState<Language>('es');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => createStyles(colors), [colors]);
  const t = (key: TranslationKey) => translate(language, key);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      console.error('Supabase authentication is not configured.');
      return;
    }

    const supabase = getSupabaseClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      setAuthenticated(Boolean(user));

      if (user) {
        const fullName = user.user_metadata.full_name;
        const fallbackName = user.email?.split('@')[0] ?? '';
        setMemberName(
          typeof fullName === 'string' && fullName.trim()
            ? fullName.trim()
            : fallbackName,
        );
        setMemberEmail(user.email ?? '');
        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
          setActiveTab('home');
        }
      } else {
        setMemberName('');
        setMemberEmail('');
        if (event === 'SIGNED_OUT') {
          setAuthMode('welcome');
          setActiveTab('home');
        }
      }

      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const theme = useMemo(
    () => ({
      colors,
      isDark,
      toggleTheme: () => setIsDark((previous) => !previous),
      language,
      setLanguage,
      notificationsEnabled,
      setNotificationsEnabled,
    }),
    [colors, isDark, language, notificationsEnabled],
  );

  const continueAuth = async ({
    mode,
    fullName,
    email,
    password,
  }: AuthCredentials) => {
    const supabase = getSupabaseClient();

    if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });

      if (error) throw error;

      if (!data.session) {
        Alert.alert(t('emailConfirmationTitle'), t('emailConfirmationMessage'));
        setAuthMode('login');
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Unable to sign out from Supabase.', error);
      Alert.alert(
        t('signOutError'),
        error instanceof Error ? error.message : t('authErrorFallback'),
      );
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <View style={styles.app}>
            {!authReady ? (
              <View style={styles.authLoading}>
                <ActivityIndicator size="large" color={colors.purple} />
              </View>
            ) : !authenticated ? (
              <AuthScreen
                mode={authMode}
                onChangeMode={setAuthMode}
                onContinue={continueAuth}
              />
            ) : (
              <>
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  {activeTab === 'home' && (
                    <HomeScreen
                      memberName={memberName}
                      onOpenClasses={() => setActiveTab('classes')}
                      onOpenTraining={() => setActiveTab('training')}
                    />
                  )}
                  {activeTab === 'classes' && <ClassesScreen />}
                  {activeTab === 'training' && <TrainingScreen />}
                  {activeTab === 'plans' && (
                    <PlansScreen
                      onSelectPlan={(plan) => {
                        setSelectedPlan(plan);
                        setActiveTab('payment');
                      }}
                    />
                  )}
                  {activeTab === 'payment' && selectedPlan && (
                    <PaymentScreen
                      plan={selectedPlan}
                      onBack={() => setActiveTab('plans')}
                    />
                  )}
                  {activeTab === 'support' && (
                    <SupportScreen onBack={() => setActiveTab('profile')} />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileScreen
                      memberName={memberName}
                      memberEmail={memberEmail}
                      onOpenPreferences={() => setActiveTab('preferences')}
                      onOpenEditProfile={() => setActiveTab('editProfile')}
                      onOpenSupport={() => setActiveTab('support')}
                      onSignOut={signOut}
                    />
                  )}
                  {activeTab === 'preferences' && (
                    <PreferencesScreen
                      onBack={() => setActiveTab('profile')}
                      onEditProfile={() => setActiveTab('editProfile')}
                    />
                  )}
                  {activeTab === 'editProfile' && (
                    <EditProfileScreen
                      memberName={memberName}
                      memberEmail={memberEmail}
                      onBack={() => setActiveTab('preferences')}
                      onSave={(name, email) => {
                        setMemberName(name);
                        setMemberEmail(email);
                        setActiveTab('profile');
                      }}
                    />
                  )}
                </ScrollView>
                <View style={styles.tabBar}>
                  {tabs.map((tab) => {
                    const selected = activeTab === tab.id;
                    return (
                      <Pressable
                        key={tab.id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        onPress={() => setActiveTab(tab.id)}
                        style={styles.tab}
                      >
                        <Ionicons
                          name={tab.icon}
                          size={21}
                          color={selected ? colors.greenAccent : colors.muted}
                        />
                        <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>
                          {t(tab.label)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ThemeContext.Provider>
  );
}

function AuthScreen({
  mode,
  onChangeMode,
  onContinue,
}: {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onContinue: (credentials: AuthCredentials) => Promise<void>;
}) {
  const { colors, styles, t } = useAppTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isForm = mode !== 'welcome';
  const isRegister = mode === 'register';

  const changeMode = (nextMode: AuthMode) => {
    setError('');
    onChangeMode(nextMode);
  };

  const submit = async () => {
    if (isSubmitting) return;
    const cleanEmail = email.trim();
    if (isRegister && !name.trim()) {
      setError(t('nameRequired'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(t('invalidEmail'));
      return;
    }
    if (password.length < (isRegister ? 8 : 1)) {
      setError(isRegister ? t('passwordMin') : t('passwordRequired'));
      return;
    }
    if (isRegister && password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onContinue({
        mode: isRegister ? 'register' : 'login',
        fullName: isRegister ? name.trim() : '',
        email: cleanEmail,
        password,
      });
    } catch (submitError) {
      console.error('Supabase authentication request failed.', submitError);
      const message =
        submitError instanceof Error && submitError.message
          ? submitError.message
          : t('authErrorFallback');
      setError(`${t('authError')}: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.authScroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.authTop}>
        {isForm ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={() => changeMode('welcome')}
            style={styles.authBack}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
        ) : null}
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Ionicons name="sparkles" size={17} color={colors.background} />
          </View>
          <Text style={styles.brandName}>STARGYM</Text>
        </View>
        <View style={styles.authTopSpacer} />
        <ThemeToggle />
      </View>

      {mode === 'welcome' ? (
        <View style={styles.welcomeContent}>
          <ImageBackground
            source={{ uri: heroImage }}
            imageStyle={styles.welcomeImage}
            style={styles.welcomeHero}
          >
            <View style={styles.welcomeImageShade} />
            <View style={styles.welcomeHeroCopy}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>{t('welcomeTag')}</Text>
              </View>
              <Text style={styles.welcomeTitle}>
                {t('welcomeTitle')}<Text style={styles.titleAccent}>.</Text>
              </Text>
            </View>
          </ImageBackground>
          <Text style={styles.welcomeDescription}>
            {t('welcomeDescription')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => changeMode('register')}
            style={styles.authPrimaryButton}
          >
            <Text style={styles.authPrimaryText}>{t('createAccount')}</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.background} />
          </Pressable>
          <View style={styles.authSwitchRow}>
            <Text style={styles.authSwitchText}>{t('haveAccount')}</Text>
            <Pressable
              disabled={isSubmitting}
              onPress={() => changeMode('login')}
              hitSlop={8}
            >
              <Text style={styles.authSwitchAction}>{t('signIn')}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.authForm}>
          <Text style={styles.eyebrow}>
            {t(isRegister ? 'registerEyebrow' : 'loginEyebrow')}
          </Text>
          <Text style={styles.authTitle}>
            {t(isRegister ? 'registerTitle' : 'loginTitle')}
            <Text style={styles.titleAccent}>.</Text>
          </Text>
          <Text style={styles.authSubtitle}>
            {t(isRegister ? 'registerSubtitle' : 'loginSubtitle')}
          </Text>

          {isRegister && (
            <AuthField
              label={t('name')}
              placeholder={t('yourName')}
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError('');
              }}
              icon="person-outline"
              autoCapitalize="words"
              textContentType="name"
            />
          )}
          <AuthField
            label={t('email')}
            placeholder={t('emailPlaceholder')}
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError('');
            }}
            icon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            textContentType="emailAddress"
          />
          <AuthField
            label={t('password')}
            placeholder={isRegister ? t('passwordHint') : t('passwordPlaceholder')}
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setError('');
            }}
            icon="lock-closed-outline"
            secureTextEntry
            textContentType={isRegister ? 'newPassword' : 'password'}
          />
          {isRegister && (
            <AuthField
              label={t('confirmPassword')}
              placeholder={t('repeatPassword')}
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setError('');
              }}
              icon="lock-closed-outline"
              secureTextEntry
              textContentType="newPassword"
            />
          )}

          {error ? (
            <Text accessibilityRole="alert" style={styles.authError}>{error}</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            disabled={isSubmitting}
            onPress={submit}
            style={[styles.authPrimaryButton, styles.authSubmit]}
          >
            <Text style={styles.authPrimaryText}>
              {isSubmitting
                ? t('authSubmitting')
                : t(isRegister ? 'createAccountAction' : 'signInAction')}
            </Text>
            {!isSubmitting && (
              <Ionicons name="arrow-forward" size={18} color={colors.background} />
            )}
          </Pressable>
          <View style={styles.authSwitchRow}>
            <Text style={styles.authSwitchText}>
              {t(isRegister ? 'haveAccount' : 'noAccount')}
            </Text>
            <Pressable
              disabled={isSubmitting}
              onPress={() => changeMode(isRegister ? 'login' : 'register')}
              hitSlop={8}
            >
              <Text style={styles.authSwitchAction}>
                {t(isRegister ? 'signIn' : 'createAccount')}
              </Text>
            </Pressable>
          </View>
        </View>
      )}
      <Text style={styles.authProviderNotice}>{t('authProviderNotice')}</Text>
    </ScrollView>
  );
}

function AuthField({
  label,
  icon,
  ...inputProps
}: {
  label: string;
  icon: IconName;
} & ComponentProps<typeof TextInput>) {
  const { colors, styles } = useAppTheme();
  return (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons name={icon} size={18} color={colors.muted} />
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.greenAccent}
          style={styles.authInput}
        />
      </View>
    </View>
  );
}

function Header() {
  const { colors, styles, notificationsEnabled, t } = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Ionicons name="sparkles" size={17} color={colors.background} />
        </View>
        <Text style={styles.brandName}>STARGYM</Text>
      </View>
      <View style={styles.headerActions}>
        <ThemeToggle />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('notifications')}
          onPress={() =>
            Alert.alert(
              notificationsEnabled ? t('notifications') : t('notificationDisabled'),
              t('noNewNotifications'),
            )
          }
          style={styles.notificationButton}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          {notificationsEnabled && <View style={styles.notificationDot} />}
        </Pressable>
      </View>
    </View>
  );
}

function ThemeToggle() {
  const { colors, isDark, toggleTheme, styles, t } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isDark ? t('switchToLight') : t('switchToDark')}
      onPress={toggleTheme}
      style={styles.themeButton}
    >
      <Ionicons
        name={isDark ? 'sunny-outline' : 'moon-outline'}
        size={19}
        color={colors.purple}
      />
    </Pressable>
  );
}
function HomeScreen({
  memberName,
  onOpenClasses,
  onOpenTraining,
}: {
  memberName: string;
  onOpenClasses: () => void;
  onOpenTraining: () => void;
}) {
  const { colors, styles, t, language } = useAppTheme();
  const { classes, isLoading, hasLoadError, retryLoad } = useUpcomingClasses();
  const { bookingClassId, notice, reserveClass } = useReserveClass();
  const weekdays = language === 'es'
    ? ['L', 'M', 'X', 'J', 'V', 'S', 'D']
    : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <>
      <Header />
      <ReservationNoticeBanner notice={notice} />
      <View style={styles.greeting}>
        <Text style={styles.eyebrow}>{t('homeEyebrow')}</Text>
        <Text style={styles.title}>
          {t('hello')}, {memberName}<Text style={styles.titleAccent}>.</Text>
        </Text>
        <Text style={styles.subtitle}>{t('homeSubtitle')}</Text>
      </View>

      <ImageBackground
        source={{ uri: heroImage }}
        imageStyle={styles.heroImage}
        style={styles.hero}
      >
        <View style={styles.heroShade} />
        <View style={styles.heroContent}>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{t('workoutToday')}</Text>
          </View>
          <View>
            <Text style={styles.heroTitle}>{t('workoutTitle')}</Text>
            <Pressable onPress={onOpenTraining} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>{t('viewWorkout')}</Text>
              <Ionicons name="arrow-forward" size={17} color={colors.background} />
            </Pressable>
          </View>
        </View>
      </ImageBackground>

      <View style={styles.membershipCard}>
        <View style={styles.membershipIcon}>
          <Ionicons name="sparkles" size={18} color={colors.greenAccent} />
        </View>
        <View style={styles.membershipInfo}>
          <Text style={styles.cardEyebrow}>{t('membership')}</Text>
          <Text style={styles.membershipName}>{t('membershipBlack')}</Text>
        </View>
        <Pressable
          accessibilityLabel={t('viewPass')}
          onPress={() => Alert.alert(t('passTitle'), t('passDetails'))}
          style={styles.membershipAction}
        >
          <Ionicons name="qr-code-outline" size={20} color={colors.text} />
          <Ionicons name="chevron-forward" size={15} color={colors.muted} />
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>{t('yourWeek')}</Text>
          <Text style={styles.sectionCaption}>{t('consistency')}</Text>
        </View>
        <Text style={styles.weekCount}>
          3<Text style={styles.weekGoal}> / 4 {t('days')}</Text>
        </Text>
      </View>
      <View style={styles.weekCard}>
        <View style={styles.chart}>
          {[
            { day: weekdays[0], height: 28, active: true },
            { day: weekdays[1], height: 42, active: true },
            { day: weekdays[2], height: 34, active: true },
            { day: weekdays[3], height: 20, active: false },
            { day: weekdays[4], height: 30, active: false },
            { day: weekdays[5], height: 24, active: false },
            { day: weekdays[6], height: 18, active: false },
          ].map((item, index) => (
            <View key={`${index}-${item.day}`} style={styles.chartColumn}>
              <View
                style={[
                  styles.chartBar,
                  { height: item.height },
                  item.active && styles.chartBarActive,
                  index === 3 && styles.chartBarToday,
                ]}
              />
              <Text style={[styles.chartDay, index === 3 && styles.chartDayToday]}>
                {item.day}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.streak}>
          <Ionicons name="flash" size={16} color={colors.greenAccent} />
          <Text style={styles.streakText}>{t('streak')}</Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>{t('nextClass')}</Text>
          <Text style={styles.sectionCaption}>{t('goodPlan')}</Text>
        </View>
        <Pressable onPress={onOpenClasses} hitSlop={8} style={styles.seeAll}>
          <Text style={styles.seeAllText}>{t('viewAll')}</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.greenAccent} />
        </Pressable>
      </View>
      {isLoading ? (
        <View style={styles.planMessageCard}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.planMessageText}>{t('classesLoading')}</Text>
        </View>
      ) : hasLoadError ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('classesLoadFailed')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={retryLoad}
            style={styles.planRetryButton}
          >
            <Text style={styles.planRetryText}>{t('retry')}</Text>
          </Pressable>
        </View>
      ) : classes.length === 0 ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageText}>{t('classesEmpty')}</Text>
        </View>
      ) : (
        <ClassCard
          title={classes[0].name}
          coach={classes[0].coachName || t('classCoachPending')}
          time={formatClassSchedule(classes[0], language, t('workoutsShort'))}
          disabled={bookingClassId !== null}
          isLoading={bookingClassId === classes[0].id}
          onBook={() => void reserveClass(classes[0])}
        />
      )}
      <View style={styles.bottomSpacer} />
    </>
  );
}

function ClassesScreen() {
  const { colors, styles, t, language } = useAppTheme();
  const { classes, isLoading, hasLoadError, retryLoad } = useUpcomingClasses();
  const { bookingClassId, notice, reserveClass } = useReserveClass();

  return (
    <>
      <Header />
      <ReservationNoticeBanner notice={notice} />
      <Text style={styles.eyebrow}>{t('moveYourWay')}</Text>
      <Text style={styles.title}>{t('classesTitle')}<Text style={styles.titleAccent}>.</Text></Text>
      <Text style={[styles.subtitle, styles.pageSubtitle]}>
        {t('classesSubtitle')}
      </Text>
      <View style={styles.dayPill}>
        <Ionicons name="calendar-outline" size={17} color={colors.greenAccent} />
        <Text style={styles.dayPillText}>{t('todaySchedule')}</Text>
      </View>
      <Text style={[styles.sectionTitle, styles.listHeading]}>{t('comingSoon')}</Text>
      {isLoading ? (
        <View style={styles.planMessageCard}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.planMessageText}>{t('classesLoading')}</Text>
        </View>
      ) : hasLoadError ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('classesLoadFailed')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={retryLoad}
            style={styles.planRetryButton}
          >
            <Text style={styles.planRetryText}>{t('retry')}</Text>
          </Pressable>
        </View>
      ) : classes.length === 0 ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageText}>{t('classesEmpty')}</Text>
        </View>
      ) : (
        classes.map((gymClass) => (
          <ClassCard
            key={gymClass.id}
            title={gymClass.name}
            coach={gymClass.coachName || t('classCoachPending')}
            time={formatClassSchedule(gymClass, language, t('workoutsShort'))}
            disabled={bookingClassId !== null}
            isLoading={bookingClassId === gymClass.id}
            onBook={() => void reserveClass(gymClass)}
          />
        ))
      )}
    </>
  );
}

function PlansScreen({ onSelectPlan }: { onSelectPlan: (plan: MembershipPlan) => void }) {
  const { colors, styles, language, t } = useAppTheme();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadPlans = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('membership_plans')
          .select('id, name, description, price, currency, billing_period, benefits')
          .eq('is_active', true)
          .eq('is_sample', false)
          .eq('currency', 'USD')
          .order('sort_order', { ascending: true });

        if (error) throw error;

        const rows: unknown[] = data ?? [];
        const publishedPlans = rows.map(parseMembershipPlan);
        if (isMounted) setPlans(publishedPlans);
      } catch (error) {
        console.error('Unable to load Stargym membership plans.', error);
        if (isMounted) setHasLoadError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadPlans();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setHasLoadError(false);
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  return (
    <>
      <Header />
      <Text style={styles.eyebrow}>{t('plansEyebrow')}</Text>
      <Text style={styles.title}>
        {t('plansTitle')}<Text style={styles.titleAccent}>.</Text>
      </Text>
      <Text style={[styles.subtitle, styles.pageSubtitle]}>{t('plansSubtitle')}</Text>
      {isLoading ? (
        <View style={styles.planMessageCard}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.planMessageText}>{t('plansLoading')}</Text>
        </View>
      ) : hasLoadError ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('plansLoadFailed')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={retryLoad}
            style={styles.planRetryButton}
          >
            <Text style={styles.planRetryText}>{t('retry')}</Text>
          </Pressable>
        </View>
      ) : plans.length === 0 ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('plansEmpty')}</Text>
          <Text style={styles.planMessageText}>{t('plansEmptyDetails')}</Text>
        </View>
      ) : (
        plans.map((plan) => (
          <View key={plan.id} style={styles.planCard}>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planDescription}>{plan.description}</Text>
            <View style={styles.planPriceRow}>
              <Text style={styles.planPrice}>
                {plan.price.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
                  maximumFractionDigits: 2,
                })}
              </Text>
              <View style={styles.planPriceDetails}>
                <Text style={styles.planCurrency}>{plan.currency}</Text>
                <Text style={styles.planPeriod}>
                  {plan.billingPeriod === 'year' ? t('perYear') : t('perMonth')}
                </Text>
              </View>
            </View>
            <View style={styles.planDivider} />
            {plan.benefits.map((benefit, index) => (
              <View key={`${plan.id}-${index}`} style={styles.planBenefit}>
                <Ionicons name="checkmark-circle" size={17} color={colors.greenAccent} />
                <Text style={styles.planBenefitText}>{benefit}</Text>
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() => onSelectPlan(plan)}
              style={styles.planButton}
            >
              <Text style={styles.planButtonText}>{t('choosePlan')}</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.background} />
            </Pressable>
          </View>
        ))
      )}
      <View style={styles.bottomSpacer} />
    </>
  );
}

function PaymentScreen({
  plan,
  onBack,
}: {
  plan: MembershipPlan;
  onBack: () => void;
}) {
  const { colors, styles, language, t } = useAppTheme();
  const [settings, setSettings] = useState<MobilePaymentSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('mobile_payment_settings')
          .select(
            'bank_name, bank_code, account_holder, phone_number, identity_number, instructions, usd_to_ves_rate',
          )
          .eq('id', 1)
          .eq('is_active', true)
          .maybeSingle();

        if (error) throw error;

        const paymentSettings = data ? parseMobilePaymentSettings(data) : null;
        if (isMounted) setSettings(paymentSettings);
      } catch (error) {
        console.error('Unable to load Stargym mobile payment settings.', error);
        if (isMounted) setHasLoadError(true);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadSettings();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const retryLoad = () => {
    setHasLoadError(false);
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  const price = plan.price.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
    maximumFractionDigits: 2,
  });
  const exchangeRate = settings?.usdToVesRate ?? null;
  const convertedPrice =
    exchangeRate === null ? null : plan.price * exchangeRate;
  const formattedExchangeRate =
    exchangeRate === null
      ? null
      : exchangeRate.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
          maximumFractionDigits: 4,
        });
  const formattedConvertedPrice =
    convertedPrice === null
      ? null
      : convertedPrice.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  const sendPaymentProof = async () => {
    const message = [
      t('paymentWhatsAppIntro'),
      `${t('paymentWhatsAppPlan')}: ${plan.name}`,
      `${t('paymentWhatsAppUsd')}: USD ${price}`,
      formattedConvertedPrice
        ? `${t('paymentWhatsAppVes')}: Bs. ${formattedConvertedPrice}`
        : null,
      formattedExchangeRate
        ? `${t('paymentWhatsAppRate')}: 1 USD = ${formattedExchangeRate} VES`
        : null,
      t('paymentWhatsAppProof'),
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
    const url = `https://wa.me/${supportWhatsAppNumber}?text=${encodeURIComponent(message)}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Unable to open Stargym WhatsApp payment link.', error);
      Alert.alert(t('whatsappUnavailable'), t('whatsappErrorDetails'));
    }
  };

  return (
    <>
      <Header />
      <PageHeader title={t('paymentTitle')} onBack={onBack} />
      <View style={styles.paymentSummaryCard}>
        <Text style={styles.paymentPlanLabel}>{t('paymentPlanLabel')}</Text>
        <Text style={styles.planName}>{plan.name}</Text>
        <Text style={styles.planDescription}>{plan.description}</Text>
        <View style={styles.planPriceRow}>
          <Text style={styles.planPrice}>{price}</Text>
          <View style={styles.planPriceDetails}>
            <Text style={styles.planCurrency}>{plan.currency}</Text>
            <Text style={styles.planPeriod}>
              {plan.billingPeriod === 'year' ? t('perYear') : t('perMonth')}
            </Text>
          </View>
        </View>
        {!isLoading && !hasLoadError ? (
          exchangeRate !== null && formattedConvertedPrice && formattedExchangeRate ? (
            <View style={styles.paymentConversion}>
              <Text style={styles.paymentConversionLabel}>{t('paymentAmountLabel')}</Text>
              <Text style={styles.paymentConvertedPrice}>Bs. {formattedConvertedPrice}</Text>
              <Text style={styles.paymentRateText}>
                {t('paymentRateLabel')}: 1 USD = {formattedExchangeRate} VES
              </Text>
            </View>
          ) : (
            <Text style={styles.paymentRateMissing}>{t('paymentRateMissing')}</Text>
          )
        ) : null}
      </View>

      <Text style={styles.preferenceSectionLabel}>{t('paymentInstructionsTitle')}</Text>
      {isLoading ? (
        <View style={styles.planMessageCard}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.planMessageText}>{t('plansLoading')}</Text>
        </View>
      ) : hasLoadError ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('paymentLoadError')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={retryLoad}
            style={styles.planRetryButton}
          >
            <Text style={styles.planRetryText}>{t('retry')}</Text>
          </Pressable>
        </View>
      ) : settings ? (
        <View style={styles.paymentDetailsCard}>
          <PaymentDetail label={t('paymentBank')} value={`${settings.bankName} · ${settings.bankCode}`} />
          <PaymentDetail label={t('paymentRecipient')} value={settings.accountHolder} />
          <PaymentDetail label={t('paymentPhone')} value={settings.phoneNumber} />
          <PaymentDetail label={t('paymentIdentity')} value={settings.identityNumber} />
          {settings.instructions.trim() ? (
            <PaymentDetail label={t('paymentInstructions')} value={settings.instructions} />
          ) : null}
        </View>
      ) : (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('paymentNotConfigured')}</Text>
          <Text style={styles.planMessageText}>{t('paymentNotConfiguredDetails')}</Text>
        </View>
      )}
      {!isLoading && !hasLoadError && settings ? (
        <View style={styles.paymentWhatsAppAction}>
          <Text style={styles.paymentWhatsAppDescription}>
            {t('paymentWhatsAppDescription')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={sendPaymentProof}
            style={[styles.primaryActionButton, styles.supportButton]}
          >
            <Ionicons name="logo-whatsapp" size={18} color={colors.background} />
            <Text style={styles.planButtonText}>{t('paymentWhatsAppCta')}</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.sampleNotice}>
        <Ionicons name="information-circle-outline" size={17} color={colors.purple} />
        <Text style={styles.sampleNoticeText}>{t('paymentCurrencyNotice')}</Text>
      </View>
      <View style={styles.bottomSpacer} />
    </>
  );
}

function PaymentDetail({ label, value }: { label: string; value: string }) {
  const { styles } = useAppTheme();
  return (
    <View style={styles.paymentDetail}>
      <Text style={styles.paymentDetailLabel}>{label}</Text>
      <Text style={styles.paymentDetailValue}>{value}</Text>
    </View>
  );
}

function ClassCard({
  title,
  coach,
  time,
  onBook,
  disabled = false,
  isLoading = false,
}: {
  title: string;
  coach: string;
  time: string;
  onBook: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}) {
  const { colors, styles, t } = useAppTheme();
  return (
    <View style={styles.classCard}>
      <ImageBackground
        source={{ uri: classImage }}
        imageStyle={styles.classImage}
        style={styles.classThumbnail}
      >
        <View style={styles.classImageShade} />
        <Ionicons name="barbell-outline" size={22} color={colors.greenAccent} />
      </ImageBackground>
      <View style={styles.classInfo}>
        <Text numberOfLines={1} style={styles.classTitle}>{title}</Text>
        <Text style={styles.classCoach}>{coach}</Text>
        <View style={styles.classTime}>
          <Ionicons name="time-outline" size={13} color={colors.greenAccent} />
          <Text style={styles.classTimeText}>{time}</Text>
        </View>
      </View>
      <Pressable
        accessibilityLabel={`${t('reserveClass')} ${title}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onBook}
        style={styles.bookButton}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.background} />
        ) : (
          <Ionicons name="arrow-forward" size={18} color={colors.background} />
        )}
      </Pressable>
    </View>
  );
}

function TrainingScreen() {
  const { colors, styles, t } = useAppTheme();
  return (
    <>
      <Header />
      <Text style={styles.eyebrow}>{t('goodDay')}</Text>
      <Text style={styles.title}>{t('routinesTitle')}<Text style={styles.titleAccent}>.</Text></Text>
      <Text style={[styles.subtitle, styles.pageSubtitle]}>
        {t('routinesSubtitle')}
      </Text>
      <ImageBackground
        source={{ uri: heroImage }}
        imageStyle={styles.heroImage}
        style={[styles.hero, styles.trainingHero]}
      >
        <View style={styles.heroShade} />
        <View style={styles.heroContent}>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{t('todaysPlan')}</Text>
          </View>
          <View>
            <Text style={styles.heroTitle}>{t('fullBody')}</Text>
            <Text style={styles.trainingMeta}>{t('intermediateWorkout')}</Text>
          </View>
        </View>
      </ImageBackground>
      <Text style={[styles.sectionTitle, styles.listHeading]}>{t('progress')}</Text>
      <View style={styles.weekCard}>
        <View style={styles.progressRow}>
          <View style={styles.progressIcon}>
            <Ionicons name="barbell-outline" size={19} color={colors.greenAccent} />
          </View>
          <View style={styles.progressCopy}>
            <Text style={styles.membershipName}>{t('workouts')}</Text>
            <Text style={styles.classCoach}>{t('thisMonth')}</Text>
          </View>
          <Text style={styles.progressValue}>12<Text style={styles.weekGoal}> / 16</Text></Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>
      <View style={styles.bottomSpacer} />
    </>
  );
}

function ProfileScreen({
  memberName,
  memberEmail,
  onOpenPreferences,
  onOpenEditProfile,
  onOpenSupport,
  onSignOut,
}: {
  memberName: string;
  memberEmail: string;
  onOpenPreferences: () => void;
  onOpenEditProfile: () => void;
  onOpenSupport: () => void;
  onSignOut: () => void;
}) {
  const { colors, styles, t } = useAppTheme();
  return (
    <>
      <Header />
      <Text style={styles.eyebrow}>{t('yourAccount')}</Text>
      <Text style={styles.title}>{t('navProfile')}<Text style={styles.titleAccent}>.</Text></Text>
      <View style={styles.profileCard}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarText}>{memberName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{memberName}</Text>
        <Text style={styles.profileEmail}>{memberEmail}</Text>
        <Text style={styles.classCoach}>{t('memberSince')}</Text>
        <View style={styles.profileDivider} />
        <View style={styles.profileMembership}>
          <View style={styles.membershipIcon}>
            <Ionicons name="sparkles" size={18} color={colors.greenAccent} />
          </View>
          <View style={styles.membershipInfo}>
            <Text style={styles.cardEyebrow}>{t('activeMembership')}</Text>
            <Text style={styles.membershipName}>{t('membershipBlack')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenEditProfile}
        style={styles.profileOption}
      >
        <Ionicons name="person-circle-outline" size={19} color={colors.text} />
        <View style={styles.profileOptionCopy}>
          <Text style={styles.profileOptionText}>{t('profileInformation')}</Text>
          <Text style={styles.profileOptionDescription}>{t('profileDescription')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={colors.muted} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenPreferences}
        style={styles.profileOption}
      >
        <Ionicons name="settings-outline" size={19} color={colors.text} />
        <Text style={styles.profileOptionText}>{t('preferences')}</Text>
        <Ionicons name="chevron-forward" size={17} color={colors.muted} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onOpenSupport}
        style={styles.profileOption}
      >
        <Ionicons name="help-circle-outline" size={19} color={colors.text} />
        <Text style={styles.profileOptionText}>{t('helpSupport')}</Text>
        <Ionicons name="chevron-forward" size={17} color={colors.muted} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onSignOut}
        style={styles.signOutButton}
      >
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={styles.signOutText}>{t('signOut')}</Text>
      </Pressable>
    </>
  );
}

function SupportScreen({ onBack }: { onBack: () => void }) {
  const { colors, styles, t } = useAppTheme();

  const openWhatsApp = async () => {
    const url = `https://wa.me/${supportWhatsAppNumber}?text=${encodeURIComponent(t('whatsappMessage'))}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Unable to open Stargym WhatsApp support link.', error);
      Alert.alert(t('whatsappUnavailable'), t('whatsappErrorDetails'));
    }
  };

  return (
    <>
      <Header />
      <PageHeader title={t('helpSupport')} onBack={onBack} />
      <Text style={styles.subtitle}>{t('supportSubtitle')}</Text>
      <View style={styles.supportCard}>
        <View style={styles.supportIcon}>
          <Ionicons name="logo-whatsapp" size={25} color={colors.greenAccent} />
        </View>
        <Text style={styles.supportTitle}>{t('whatsappTitle')}</Text>
        <Text style={styles.supportDescription}>{t('whatsappDescription')}</Text>
        <Text style={styles.supportNumber}>{supportWhatsAppDisplay}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={openWhatsApp}
          style={[styles.primaryActionButton, styles.supportButton]}
        >
          <Ionicons name="logo-whatsapp" size={18} color={colors.background} />
          <Text style={styles.planButtonText}>{t('whatsappCta')}</Text>
        </Pressable>
      </View>
    </>
  );
}

function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const { colors, styles, t } = useAppTheme();
  return (
    <View style={styles.pageTitleRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('back')}
        onPress={onBack}
        style={styles.pageBackButton}
      >
        <Ionicons name="arrow-back" size={19} color={colors.text} />
      </Pressable>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function PreferencesScreen({
  onBack,
  onEditProfile,
}: {
  onBack: () => void;
  onEditProfile: () => void;
}) {
  const {
    colors,
    styles,
    isDark,
    toggleTheme,
    language,
    setLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
    t,
  } = useAppTheme();

  const selectTheme = (dark: boolean) => {
    if (isDark !== dark) toggleTheme();
  };

  return (
    <>
      <Header />
      <PageHeader title={t('preferencesTitle')} onBack={onBack} />
      <Text style={styles.preferenceSectionLabel}>{t('appearance').toUpperCase()}</Text>
      <View style={styles.preferenceCard}>
        <View style={styles.preferenceDescription}>
          <Text style={styles.preferenceTitle}>{t('appearance')}</Text>
          <Text style={styles.preferenceCaption}>{t('appearanceDescription')}</Text>
        </View>
        <View style={styles.preferenceOptions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: !isDark }}
            onPress={() => selectTheme(false)}
            style={[styles.preferenceChoice, !isDark && styles.preferenceChoiceSelected]}
          >
            <Ionicons
              name="sunny-outline"
              size={16}
              color={!isDark ? colors.purple : colors.muted}
            />
            <Text
              style={[
                styles.preferenceChoiceText,
                !isDark && styles.preferenceChoiceTextSelected,
              ]}
            >
              {t('lightMode')}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isDark }}
            onPress={() => selectTheme(true)}
            style={[styles.preferenceChoice, isDark && styles.preferenceChoiceSelected]}
          >
            <Ionicons
              name="moon-outline"
              size={16}
              color={isDark ? colors.purple : colors.muted}
            />
            <Text
              style={[
                styles.preferenceChoiceText,
                isDark && styles.preferenceChoiceTextSelected,
              ]}
            >
              {t('darkMode')}
            </Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.preferenceSectionLabel}>{t('notifications').toUpperCase()}</Text>
      <View style={styles.preferenceCard}>
        <View style={styles.preferenceDescription}>
          <Text style={styles.preferenceTitle}>{t('notifications')}</Text>
          <Text style={styles.preferenceCaption}>{t('notificationsDescription')}</Text>
        </View>
        <Switch
          accessibilityLabel={t('notifications')}
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: colors.border, true: colors.purple }}
          thumbColor={colors.surface}
        />
      </View>

      <Text style={styles.preferenceSectionLabel}>{t('language').toUpperCase()}</Text>
      <View style={styles.preferenceCard}>
        <View style={styles.preferenceDescription}>
          <Text style={styles.preferenceTitle}>{t('language')}</Text>
        </View>
        <View style={styles.preferenceOptions}>
          {(['es', 'en'] as const).map((option) => {
            const selected = language === option;
            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLanguage(option)}
                style={[styles.preferenceChoice, selected && styles.preferenceChoiceSelected]}
              >
                <Text
                  style={[
                    styles.preferenceChoiceText,
                    selected && styles.preferenceChoiceTextSelected,
                  ]}
                >
                  {option === 'es' ? t('spanish') : t('english')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.preferenceSectionLabel}>{t('profileInformation').toUpperCase()}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onEditProfile}
        style={styles.preferenceCard}
      >
        <View style={styles.preferenceDescription}>
          <Text style={styles.preferenceTitle}>{t('editProfile')}</Text>
          <Text style={styles.preferenceCaption}>{t('profileDescription')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
    </>
  );
}

function EditProfileScreen({
  memberName,
  memberEmail,
  onBack,
  onSave,
}: {
  memberName: string;
  memberEmail: string;
  onBack: () => void;
  onSave: (name: string, email: string) => void;
}) {
  const { colors, styles, t } = useAppTheme();
  const [name, setName] = useState(memberName);
  const [email, setEmail] = useState(memberEmail);
  const [error, setError] = useState('');

  const save = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setError(t('nameRequired'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(t('invalidEmail'));
      return;
    }
    Alert.alert(t('saved'), t('savedDescription'));
    onSave(cleanName, cleanEmail);
  };

  return (
    <>
      <Header />
      <PageHeader title={t('editProfile')} onBack={onBack} />
      <View style={styles.profileEditCard}>
        <AuthField
          label={t('name')}
          placeholder={t('yourName')}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError('');
          }}
          icon="person-outline"
          autoCapitalize="words"
          textContentType="name"
        />
        <AuthField
          label={t('email')}
          placeholder={t('emailPlaceholder')}
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setError('');
          }}
          icon="mail-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
        />
        {error ? (
          <Text accessibilityRole="alert" style={styles.authError}>{error}</Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={save}
          style={[styles.authPrimaryButton, styles.saveProfileButton]}
        >
          <Text style={styles.authPrimaryText}>{t('saveChanges')}</Text>
          <Ionicons name="checkmark" size={18} color={colors.background} />
        </Pressable>
      </View>
    </>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  app: {
    flex: 1,
    backgroundColor: colors.background,
  },
  authLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 8,
  },
  authScroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 15,
  },
  authTop: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  authTopSpacer: {
    flex: 1,
  },
  authBack: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  welcomeContent: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 15,
  },
  welcomeHero: {
    height: 370,
    maxHeight: 460,
    minHeight: 300,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLight,
    justifyContent: 'flex-end',
  },
  welcomeImage: {
    borderRadius: 25,
  },
  welcomeImageShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 6, 15, 0.4)',
  },
  welcomeHeroCopy: {
    padding: 21,
    gap: 18,
  },
  welcomeTitle: {
    color: colors.imageText,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '700',
    letterSpacing: -1,
  },
  welcomeDescription: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 19,
    marginBottom: 18,
  },
  authPrimaryButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    backgroundColor: colors.greenAccent,
    borderRadius: 15,
    paddingHorizontal: 16,
  },
  authPrimaryText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '700',
  },
  authSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 19,
  },
  authSwitchText: {
    color: colors.muted,
    fontSize: 12,
  },
  authSwitchAction: {
    color: colors.greenAccent,
    fontSize: 12,
    fontWeight: '700',
  },
  authForm: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 20,
  },
  authTitle: {
    color: colors.text,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  authSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 24,
  },
  authField: {
    marginBottom: 16,
  },
  authFieldLabel: {
    color: colors.fieldLabel,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  authInputWrap: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  authInput: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 12,
  },
  authError: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 17,
    marginTop: -4,
    marginBottom: 12,
  },
  authSubmit: {
    marginTop: 2,
  },
  authProviderNotice: {
    color: colors.authProviderNotice,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'center',
    paddingTop: 8,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
    marginHorizontal: -5,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandMark: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  themeButton: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2.2,
  },
  notificationButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.greenAccent,
    borderWidth: 1,
    borderColor: colors.surface,
  },
  greeting: {
    marginBottom: 20,
  },
  eyebrow: {
    color: colors.greenAccent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -1.2,
  },
  titleAccent: {
    color: colors.purple,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 5,
  },
  pageSubtitle: {
    marginTop: 7,
    marginBottom: 22,
  },
  hero: {
    height: 228,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLight,
    marginBottom: 13,
  },
  heroImage: {
    borderRadius: 22,
  },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 6, 15, 0.53)',
  },
  heroContent: {
    flex: 1,
    padding: 18,
    justifyContent: 'space-between',
  },
  liveBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(12, 9, 18, 0.72)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.greenAccent,
  },
  liveText: {
    color: colors.imageText,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroTitle: {
    color: colors.imageText,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 13,
  },
  primaryButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.greenAccent,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
  membershipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 17,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    marginBottom: 24,
  },
  membershipIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.purpleSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  membershipInfo: {
    flex: 1,
    marginLeft: 11,
  },
  cardEyebrow: {
    color: colors.purpleMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 3,
  },
  membershipName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  membershipAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 5,
    paddingLeft: 8,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  sectionCaption: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  weekCount: {
    color: colors.greenAccent,
    fontSize: 17,
    fontWeight: '700',
  },
  weekGoal: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  weekCard: {
    padding: 15,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 23,
  },
  chart: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  chartColumn: {
    alignItems: 'center',
    gap: 7,
  },
  chartBar: {
    width: 18,
    borderRadius: 6,
    backgroundColor: colors.chartTrack,
  },
  chartBarActive: {
    backgroundColor: colors.purple,
  },
  chartBarToday: {
    borderWidth: 1,
    borderColor: colors.greenAccent,
  },
  chartDay: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '600',
  },
  chartDayToday: {
    color: colors.greenAccent,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  streakText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '500',
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
  },
  seeAllText: {
    color: colors.greenAccent,
    fontSize: 11,
    fontWeight: '600',
  },
  reservationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.greenAccent,
  },
  reservationNoticeError: {
    borderColor: colors.danger,
  },
  reservationNoticeIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.surfaceLight,
  },
  reservationNoticeCopy: {
    flex: 1,
  },
  reservationNoticeTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  reservationNoticeMessage: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 2,
  },
  classCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
    marginBottom: 11,
  },
  classThumbnail: {
    width: 67,
    height: 70,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classImage: {
    borderRadius: 12,
  },
  classImageShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 6, 15, 0.43)',
  },
  classInfo: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    marginRight: 7,
  },
  classTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 3,
  },
  classCoach: {
    color: colors.muted,
    fontSize: 10,
  },
  classTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  classTimeText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '500',
  },
  bookButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.greenAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 25,
  },
  dayPillText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  listHeading: {
    marginBottom: 13,
  },
  trainingHero: {
    marginBottom: 24,
  },
  trainingMeta: {
    color: colors.imageText,
    fontSize: 11,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.purpleSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCopy: {
    flex: 1,
    marginLeft: 11,
  },
  progressValue: {
    color: colors.greenAccent,
    fontSize: 16,
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.chartTrack,
    marginTop: 15,
    overflow: 'hidden',
  },
  progressFill: {
    width: '75%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.greenAccent,
  },
  profileCard: {
    alignItems: 'center',
    padding: 20,
    marginTop: 23,
    marginBottom: 15,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarLarge: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: colors.greenAccent,
    fontSize: 26,
    fontWeight: '700',
  },
  profileName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '600',
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  profileDivider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 18,
  },
  profileMembership: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 16,
    marginBottom: 9,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
  },
  profileOptionText: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  profileOptionCopy: {
    flex: 1,
  },
  profileOptionDescription: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 3,
  },
  pageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 21,
  },
  pageBackButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  preferenceSectionLabel: {
    color: colors.greenAccent,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
    marginTop: 7,
  },
  preferenceCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  preferenceDescription: {
    flex: 1,
    minWidth: 110,
  },
  preferenceTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  preferenceCaption: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  preferenceOptions: {
    flexDirection: 'row',
    gap: 7,
  },
  preferenceChoice: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  preferenceChoiceSelected: {
    backgroundColor: colors.purpleSurface,
    borderColor: colors.purpleBorder,
  },
  preferenceChoiceText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '500',
  },
  preferenceChoiceTextSelected: {
    color: colors.purple,
    fontWeight: '700',
  },
  profileEditCard: {
    marginTop: 5,
    padding: 17,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  saveProfileButton: {
    marginTop: 8,
  },
  primaryActionButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 14,
    backgroundColor: colors.greenAccent,
  },
  supportCard: {
    alignItems: 'center',
    padding: 22,
    marginTop: 14,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  supportIcon: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    borderRadius: 27,
    backgroundColor: colors.purpleSurface,
  },
  supportTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  supportDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    textAlign: 'center',
  },
  supportNumber: {
    color: colors.purple,
    fontSize: 14,
    fontWeight: '700',
    marginVertical: 18,
  },
  supportButton: {
    width: '100%',
  },
  sampleNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 12,
    marginBottom: 17,
    borderRadius: 13,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  sampleNoticeText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  planCard: {
    padding: 17,
    marginBottom: 13,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planMessageCard: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
    marginTop: 10,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planMessageTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  planMessageText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
  planRetryButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 11,
    backgroundColor: colors.greenAccent,
  },
  planRetryText: {
    color: colors.background,
    fontSize: 11,
    fontWeight: '700',
  },
  paymentSummaryCard: {
    padding: 18,
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 18,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  paymentConversion: {
    paddingTop: 13,
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.purpleBorder,
  },
  paymentConversionLabel: {
    color: colors.purpleMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  paymentConvertedPrice: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '700',
    marginTop: 4,
  },
  paymentRateText: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  paymentRateMissing: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 14,
  },
  paymentPlanLabel: {
    color: colors.purpleMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 9,
  },
  paymentWhatsAppAction: {
    gap: 10,
    marginTop: 14,
    marginBottom: 17,
  },
  paymentWhatsAppDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  paymentDetailsCard: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentDetail: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  paymentDetailLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 4,
  },
  paymentDetailValue: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },
  planName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  planDescription: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  planPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 17,
  },
  planPrice: {
    color: colors.text,
    fontSize: 31,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  planPriceDetails: {
    gap: 2,
  },
  planCurrency: {
    color: colors.purple,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  planPeriod: {
    color: colors.muted,
    fontSize: 10,
  },
  planDivider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: colors.border,
  },
  planBenefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },
  planBenefitText: {
    flex: 1,
    color: colors.text,
    fontSize: 11,
  },
  planButton: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 7,
    borderRadius: 12,
    backgroundColor: colors.greenAccent,
  },
  planButtonText: {
    color: colors.background,
    fontSize: 11,
    fontWeight: '700',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    marginTop: 8,
    marginBottom: 15,
  },
  signOutText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 8,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 11,
    paddingBottom: Platform.OS === 'ios' ? 5 : 10,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 3,
  },
  tabLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '500',
  },
  tabLabelSelected: {
    color: colors.greenAccent,
    fontWeight: '600',
  },
});

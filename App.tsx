import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import MaskedView from '@react-native-masked-view/masked-view';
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
  notify: (title: string, message?: string) => void;
  openCouponsModal: () => void;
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
  notify: () => {},
  openCouponsModal: () => {},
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
  phone: string;
  birthDate: string;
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
    phone: 'TELÉFONO',
    birthDate: 'FECHA DE NACIMIENTO',
    email: 'CORREO ELECTRÓNICO',
    password: 'CONTRASEÑA',
    confirmPassword: 'CONFIRMAR CONTRASEÑA',
    yourName: 'Tu nombre',
    phonePlaceholder: '+58 412 5898964',
    birthDatePlaceholder: 'DD/MM/AAAA',
    emailPlaceholder: 'nombre@correo.com',
    passwordHint: 'Mínimo 8 caracteres',
    passwordPlaceholder: 'Tu contraseña',
    repeatPassword: 'Repite tu contraseña',
    nameRequired: 'Escribe tu nombre para continuar.',
    invalidPhone: 'Introduce un número de teléfono válido.',
    invalidBirthDate: 'Introduce una fecha de nacimiento válida (DD/MM/AAAA).',
    phoneAlreadyLinked: 'Teléfono ya vinculado con otra cuenta.',
    nameAlreadyLinked: 'Este nombre ya está vinculado con otra cuenta.',
    emailAlreadyLinked: 'Este correo ya está vinculado con otra cuenta.',
    accountCreatedTitle: '¡Cuenta creada!',
    accountCreatedMessage: 'Su cuenta ha sido creada exitosamente.',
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
    membershipActiveStatus: 'Activa',
    membershipInactive: 'Inactiva',
    membershipChecking: 'Verificando...',
    membershipUnavailable: 'No se pudo verificar',
    viewPass: 'Ver pase de acceso',
    passTitle: 'Tu pase Stargym',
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
    workoutForDay: 'PLAN DEL DÍA',
    chooseWorkoutDay: 'PLAN SEMANAL',
    chooseRoutine: 'Elige una rutina',
    chooseRoutineForDay: 'Selecciona una rutina para este día.',
    routineDuration: 'Duración (minutos)',
    remainingTime: 'Tiempo restante',
    timerStart: 'Iniciar',
    timerPause: 'Pausar',
    timerResume: 'Reanudar',
    timerReset: 'Reiniciar',
    timerRunning: 'Entrenamiento en curso',
    timerPaused: 'Entrenamiento pausado',
    timerCompleted: '¡Tiempo completado!',
    timerReady: 'Listo para iniciar',
    restDay: 'Día de descanso',
    timerNeedsRoutine: 'Elige una rutina para iniciar el temporizador.',
    invalidDuration: 'Introduce una duración entre 1 y 240 minutos.',
    workoutPlanLoading: 'Cargando tu plan semanal...',
    workoutPlanLoadError: 'No se pudo cargar tu plan o la lista de rutinas.',
    workoutCatalogEmpty: 'No hay rutinas activas disponibles en este momento.',
    workoutPlanSaveError: 'No se pudo guardar el plan en este dispositivo.',
    yourAccount: 'TU CUENTA',
    memberSince: 'Socio desde enero de 2024',
    activeMembership: 'MEMBRESÍA ACTIVA',
    preferences: 'Preferencias',
    helpSupport: 'Ayuda y soporte',
    supportSubtitle: 'Estamos para ayudarte con tu experiencia en Stargym.',
    whatsappTitle: 'Atención por WhatsApp',
    whatsappDescription: 'Escríbenos y te ayudaremos con tus consultas.',
    whatsappCta: 'Escribir por WhatsApp',
    supportShort: 'Soporte',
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
    profileDescription: 'Actualiza tu foto, portada, nombre y datos personales.',
    notRegistered: 'Sin registrar',
    profilePhoneLabel: 'Teléfono',
    profileBirthDateLabel: 'Fecha de nacimiento',
    updatePersonalData: 'Actualizar datos',
    completePersonalData: 'Completar datos',
    profilePhoto: 'Foto de perfil',
    changePhoto: 'Cambiar foto',
    choosePhotoSource: 'Elige cómo actualizar tu foto de perfil.',
    coverPhoto: 'Foto de portada',
    addCover: 'Agregar portada',
    changeCover: 'Cambiar portada',
    chooseCoverSource: 'Elige cómo actualizar tu foto de portada.',
    removeCover: 'Quitar portada',
    chooseFromLibrary: 'Elegir de la galería',
    takePhoto: 'Tomar foto',
    removePhoto: 'Quitar foto',
    cancel: 'Cancelar',
    photoPermissionTitle: 'Permiso necesario',
    photoLibraryPermissionDenied: 'Autoriza el acceso a tus fotos para elegir una imagen de perfil.',
    cameraPermissionDenied: 'Autoriza el acceso a la cámara para tomar tu foto de perfil.',
    photoUpdateFailed: 'No se pudo actualizar tu foto de perfil. Inténtalo de nuevo.',
    saveChanges: 'Guardar cambios',
    savingProfile: 'Guardando...',
    saved: 'Cambios guardados',
    savedDescription: 'Tu perfil se guardó en tu cuenta.',
    photoUpdatedNotification: 'Tu foto se actualizó correctamente.',
    photoRemovedNotification: 'La foto se quitó de tu perfil.',
    redeemCoupon: 'Canjear cupón',
    redeemCouponSubtitle: 'Ingresa tu código promocional para aplicarlo a tu cuenta.',
    couponCodeLabel: 'CÓDIGO DEL CUPÓN',
    couponCodePlaceholder: 'EJ: STARGYM20',
    redeemCouponAction: 'Canjear cupón',
    redeemingCoupon: 'Canjeando...',
    couponRequired: 'Escribe un código de cupón.',
    couponNotFound: 'Ese código de cupón no existe.',
    couponInactive: 'Este cupón está desactivado.',
    couponExpired: 'Este cupón ya venció.',
    couponMaxUses: 'Este cupón alcanzó su límite de usos.',
    couponAlreadyRedeemed: 'Ya canjeaste este cupón anteriormente.',
    couponRedeemedTitle: '¡Cupón canjeado!',
    couponRedeemFailed: 'No se pudo canjear el cupón. Inténtalo de nuevo.',
    activeCouponLabel: 'Último cupón canjeado',
    newVersionTitle: '¡Nueva versión disponible!',
    newVersionMessage: 'La versión {version} ya está disponible.',
    profileSaveFailed: 'No se pudo guardar tu perfil. Inténtalo de nuevo.',
    notificationDisabled: 'Notificaciones desactivadas',
    noNewNotifications: 'No tienes notificaciones nuevas.',
    reserved: '¡Plaza reservada!',
    reservationFor: 'Tu lugar en',
    reservationConfirmed: 'está confirmado.',
    todayLabel: 'HOY',
    workoutsShort: 'min',
    ourPurpose: 'NUESTRO PROPÓSITO',
    missionVisionTitle: 'Misión y Visión',
    missionTitle: 'Misión',
    missionBody: 'Acompañar a cada socio a entrenar con constancia, técnica y bienestar integral, ofreciendo espacios y rutinas accesibles para alcanzar sus metas.',
    visionTitle: 'Visión',
    visionBody: 'Ser el gimnasio referente de nuestra comunidad por la cercanía de nuestro equipo, la innovación en el seguimiento y la transformación real de hábitos saludables.',
    plansEyebrow: 'ENCUENTRA TU MEMBRESÍA',
    plansTitle: 'Planes',
    plansSubtitle: 'Elige el ritmo que mejor se adapta a ti.',
    plansLoading: 'Cargando planes...',
    plansLoadFailed: 'No pudimos cargar los planes.',
    plansEmpty: 'Aún no hay planes publicados.',
    plansEmptyDetails: 'Los planes oficiales aparecerán aquí cuando Stargym los publique.',
    retry: 'Reintentar',
    perMonth: '/ mes',
    per3Months: '/ 3 meses',
    perYear: '/ año',
    planDurationLabel: 'Duración',
    duration1Month: '1 mes',
    duration3Months: '3 meses',
    duration1Year: '1 año',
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
    phone: 'PHONE NUMBER',
    birthDate: 'DATE OF BIRTH',
    email: 'EMAIL ADDRESS',
    password: 'PASSWORD',
    confirmPassword: 'CONFIRM PASSWORD',
    yourName: 'Your name',
    phonePlaceholder: '+58 412 5898964',
    birthDatePlaceholder: 'DD/MM/YYYY',
    emailPlaceholder: 'name@email.com',
    passwordHint: 'At least 8 characters',
    passwordPlaceholder: 'Your password',
    repeatPassword: 'Repeat your password',
    nameRequired: 'Enter your name to continue.',
    invalidPhone: 'Enter a valid phone number.',
    invalidBirthDate: 'Enter a valid date of birth (DD/MM/YYYY).',
    phoneAlreadyLinked: 'Phone number already linked to another account.',
    nameAlreadyLinked: 'This name is already linked to another account.',
    emailAlreadyLinked: 'This email is already linked to another account.',
    accountCreatedTitle: 'Account created!',
    accountCreatedMessage: 'Your account has been created successfully.',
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
    membershipActiveStatus: 'Active',
    membershipInactive: 'Inactive',
    membershipChecking: 'Checking...',
    membershipUnavailable: 'Unable to verify',
    viewPass: 'View access pass',
    passTitle: 'Your Stargym pass',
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
    workoutForDay: 'WORKOUT FOR THE DAY',
    chooseWorkoutDay: 'WEEKLY PLAN',
    chooseRoutine: 'Choose a workout',
    chooseRoutineForDay: 'Select a workout for this day.',
    routineDuration: 'Duration (minutes)',
    remainingTime: 'Time remaining',
    timerStart: 'Start',
    timerPause: 'Pause',
    timerResume: 'Resume',
    timerReset: 'Reset',
    timerRunning: 'Workout in progress',
    timerPaused: 'Workout paused',
    timerCompleted: 'Time is up!',
    timerReady: 'Ready to start',
    restDay: 'Rest day',
    timerNeedsRoutine: 'Choose a workout before starting the timer.',
    invalidDuration: 'Enter a duration between 1 and 240 minutes.',
    workoutPlanLoading: 'Loading your weekly plan...',
    workoutPlanLoadError: "Couldn't load your plan or the workout list.",
    workoutCatalogEmpty: 'There are no active workouts available right now.',
    workoutPlanSaveError: "Couldn't save the plan on this device.",
    yourAccount: 'YOUR ACCOUNT',
    memberSince: 'Member since January 2024',
    activeMembership: 'ACTIVE MEMBERSHIP',
    preferences: 'Preferences',
    helpSupport: 'Help & support',
    supportSubtitle: 'We are here to help with your Stargym experience.',
    whatsappTitle: 'WhatsApp support',
    whatsappDescription: 'Send us a message and we will help with your questions.',
    whatsappCta: 'Message us on WhatsApp',
    supportShort: 'Support',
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
    profileDescription: 'Update your photo, cover, name, and personal details.',
    notRegistered: 'Not set',
    profilePhoneLabel: 'Phone',
    profileBirthDateLabel: 'Date of birth',
    updatePersonalData: 'Update details',
    completePersonalData: 'Complete details',
    profilePhoto: 'Profile photo',
    changePhoto: 'Change photo',
    choosePhotoSource: 'Choose how to update your profile photo.',
    coverPhoto: 'Cover photo',
    addCover: 'Add cover',
    changeCover: 'Change cover',
    chooseCoverSource: 'Choose how to update your cover photo.',
    removeCover: 'Remove cover',
    chooseFromLibrary: 'Choose from library',
    takePhoto: 'Take photo',
    removePhoto: 'Remove photo',
    cancel: 'Cancel',
    photoPermissionTitle: 'Permission needed',
    photoLibraryPermissionDenied: 'Allow access to your photos to choose a profile picture.',
    cameraPermissionDenied: 'Allow camera access to take your profile picture.',
    photoUpdateFailed: 'Could not update your profile photo. Please try again.',
    saveChanges: 'Save changes',
    savingProfile: 'Saving...',
    saved: 'Changes saved',
    savedDescription: 'Your profile was saved to your account.',
    photoUpdatedNotification: 'Your photo was updated.',
    photoRemovedNotification: 'The photo was removed from your profile.',
    redeemCoupon: 'Redeem coupon',
    redeemCouponSubtitle: 'Enter your promo code to apply it to your account.',
    couponCodeLabel: 'COUPON CODE',
    couponCodePlaceholder: 'E.G. STARGYM20',
    redeemCouponAction: 'Redeem coupon',
    redeemingCoupon: 'Redeeming...',
    couponRequired: 'Enter a coupon code.',
    couponNotFound: 'That coupon code does not exist.',
    couponInactive: 'This coupon is inactive.',
    couponExpired: 'This coupon has expired.',
    couponMaxUses: 'This coupon has reached its usage limit.',
    couponAlreadyRedeemed: 'You have already redeemed this coupon.',
    couponRedeemedTitle: 'Coupon redeemed!',
    couponRedeemFailed: 'Could not redeem the coupon. Please try again.',
    activeCouponLabel: 'Last redeemed coupon',
    newVersionTitle: 'New version available!',
    newVersionMessage: 'Version {version} is now available.',
    profileSaveFailed: 'Could not save your profile. Please try again.',
    notificationDisabled: 'Notifications are off',
    noNewNotifications: 'You have no new notifications.',
    reserved: 'Spot reserved!',
    reservationFor: 'Your spot in',
    reservationConfirmed: 'is confirmed.',
    todayLabel: 'TODAY',
    workoutsShort: 'min',
    ourPurpose: 'OUR PURPOSE',
    missionVisionTitle: 'Mission & Vision',
    missionTitle: 'Mission',
    missionBody: 'Support every member in training with consistency, proper technique, and holistic well-being, offering accessible spaces and routines to reach their goals.',
    visionTitle: 'Vision',
    visionBody: 'Become our community’s leading gym through attentive coaching, smart progress tracking, and lasting healthy habits.',
    plansEyebrow: 'FIND YOUR MEMBERSHIP',
    plansTitle: 'Plans',
    plansSubtitle: 'Choose the pace that works for you.',
    plansLoading: 'Loading plans...',
    plansLoadFailed: "We couldn't load the plans.",
    plansEmpty: 'No plans are published yet.',
    plansEmptyDetails: 'Official plans will appear here once Stargym publishes them.',
    retry: 'Try again',
    perMonth: '/ month',
    per3Months: '/ 3 months',
    perYear: '/ year',
    planDurationLabel: 'Duration',
    duration1Month: '1 month',
    duration3Months: '3 months',
    duration1Year: '1 year',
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

async function openSupportWhatsApp(t: (key: TranslationKey) => string) {
  const url = `https://wa.me/${supportWhatsAppNumber}?text=${encodeURIComponent(t('whatsappMessage'))}`;
  try {
    await Linking.openURL(url);
  } catch (error) {
    console.error('Unable to open Stargym WhatsApp support link.', error);
    Alert.alert(t('whatsappUnavailable'), t('whatsappErrorDetails'));
  }
}

function normalizePhoneNumber(value: string) {
  return value.replace(/\D/g, '');
}

function isValidPhoneNumber(value: string) {
  const digits = normalizePhoneNumber(value);
  return digits.length >= 7 && digits.length <= 15;
}

function formatBirthDateInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseBirthDateToIso(value: string): string | null {
  const trimmed = value.trim();
  let day = 0;
  let month = 0;
  let year = 0;

  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else {
    return null;
  }

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year
    || candidate.getUTCMonth() !== month - 1
    || candidate.getUTCDate() !== day
  ) {
    return null;
  }

  if (candidate.getTime() >= Date.now()) {
    return null;
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatBirthDateDisplay(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function isDuplicatePhoneError(error: unknown) {
  if (typeof error !== 'object' || error === null) return false;
  const message = 'message' in error && typeof error.message === 'string'
    ? error.message.toLowerCase()
    : '';
  const code = 'code' in error && typeof error.code === 'string' ? error.code : '';
  return (
    code === '23505'
    || message.includes('profiles_phone_unique_idx')
    || (message.includes('duplicate key') && message.includes('phone'))
  );
}

type ActiveCoupon = {
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
};

function applyCouponDiscount(price: number, coupon: ActiveCoupon | null) {
  if (!coupon) return price;
  const raw = coupon.discountType === 'percent'
    ? price * (1 - coupon.discountValue / 100)
    : price - coupon.discountValue;
  return Math.max(0, Math.round(raw * 100) / 100);
}

function isNewerVersion(latest: string, current: string) {
  const parse = (v: string) =>
    v.trim().replace(/^v/i, '').split('.').map((part) => Number.parseInt(part, 10) || 0);
  const [lMajor = 0, lMinor = 0, lPatch = 0] = parse(latest);
  const [cMajor = 0, cMinor = 0, cPatch = 0] = parse(current);
  if (lMajor !== cMajor) return lMajor > cMajor;
  if (lMinor !== cMinor) return lMinor > cMinor;
  return lPatch > cPatch;
}

const currentAppVersion: string = (require('./app.json') as { expo?: { version?: string } })?.expo?.version ?? '1.0.0';

function decodeBase64ToUint8Array(base64: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const byteLength = (clean.length * 3) / 4 - padding;
  const bytes = new Uint8Array(byteLength);
  let byteIndex = 0;

  for (let i = 0; i < clean.length; i += 4) {
    const c1 = chars.indexOf(clean[i]);
    const c2 = chars.indexOf(clean[i + 1]);
    const c3 = chars.indexOf(clean[i + 2]);
    const c4 = chars.indexOf(clean[i + 3]);
    const triplet = (c1 << 18) | (c2 << 12) | ((c3 & 63) << 6) | (c4 & 63);
    if (byteIndex < byteLength) bytes[byteIndex++] = (triplet >> 16) & 255;
    if (byteIndex < byteLength) bytes[byteIndex++] = (triplet >> 8) & 255;
    if (byteIndex < byteLength) bytes[byteIndex++] = triplet & 255;
  }

  return bytes;
}

type MemberTagItem = {
  id: string;
  name: string;
  color: string;
  iconUrl: string | null;
};

type MemberImageKind = 'avatar' | 'cover';

function getMemberImageStorageKey(kind: MemberImageKind, memberId: string) {
  return kind === 'avatar'
    ? `stargym.profileAvatar.${memberId}`
    : `stargym.profileCover.${memberId}`;
}

async function pickMemberImage(
  source: 'library' | 'camera',
  aspect: [number, number],
  t: (key: TranslationKey) => string,
): Promise<string | null> {
  const pickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect,
    quality: 0.35,
    base64: true,
  };

  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('photoPermissionTitle'), t('cameraPermissionDenied'));
      return null;
    }
    const result = await ImagePicker.launchCameraAsync(pickerOptions);
    if (result.canceled || !result.assets?.[0]) return null;
    const asset = result.assets[0];
    return asset.base64
      ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`
      : asset.uri;
  }

  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t('photoPermissionTitle'), t('photoLibraryPermissionDenied'));
      return null;
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  return asset.base64
    ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`
    : asset.uri;
}

function promptMemberImageUpdate({
  title,
  message,
  removeLabel,
  hasPhoto,
  aspect,
  onSelectPhoto,
  onRemovePhoto,
  t,
}: {
  title: string;
  message: string;
  removeLabel: string;
  hasPhoto: boolean;
  aspect: [number, number];
  onSelectPhoto: (uri: string) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  t: (key: TranslationKey) => string;
}) {
  const runPick = async (source: 'library' | 'camera') => {
    try {
      const nextUri = await pickMemberImage(source, aspect, t);
      if (nextUri) {
        await onSelectPhoto(nextUri);
      }
    } catch (error) {
      console.error('Unable to update member photo.', error);
      Alert.alert(title, t('photoUpdateFailed'));
    }
  };

  const runRemove = async () => {
    try {
      await onRemovePhoto();
    } catch (error) {
      console.error('Unable to remove member photo.', error);
      Alert.alert(title, t('photoUpdateFailed'));
    }
  };

  if (Platform.OS === 'web') {
    void runPick('library');
    return;
  }

  const buttons: Parameters<typeof Alert.alert>[2] = [
    { text: t('chooseFromLibrary'), onPress: () => void runPick('library') },
    { text: t('takePhoto'), onPress: () => void runPick('camera') },
  ];
  if (hasPhoto && Platform.OS === 'ios') {
    buttons.push({
      text: removeLabel,
      style: 'destructive',
      onPress: () => void runRemove(),
    });
  }
  buttons.push({ text: t('cancel'), style: 'cancel' });

  Alert.alert(title, message, buttons, { cancelable: true });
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

const WEEKDAY_IDS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;
type WeekdayId = (typeof WEEKDAY_IDS)[number];

type RoutineId = string;

type WorkoutRoutine = {
  id: RoutineId;
  nameEs: string;
  nameEn: string;
  description: string;
  defaultDurationMinutes: number;
  isRestDay: boolean;
};

const FALLBACK_WORKOUT_ROUTINES: WorkoutRoutine[] = [
  {
    id: 'fullBody',
    nameEs: 'Cuerpo completo',
    nameEn: 'Full body',
    description: 'Entrenamiento equilibrado para todo el cuerpo.',
    defaultDurationMinutes: 45,
    isRestDay: false,
  },
  {
    id: 'strength',
    nameEs: 'Fuerza',
    nameEn: 'Strength',
    description: 'Rutina enfocada en fuerza y control.',
    defaultDurationMinutes: 45,
    isRestDay: false,
  },
  {
    id: 'cardio',
    nameEs: 'Cardio',
    nameEn: 'Cardio',
    description: 'Trabajo cardiovascular para mejorar tu resistencia.',
    defaultDurationMinutes: 30,
    isRestDay: false,
  },
  {
    id: 'mobility',
    nameEs: 'Movilidad',
    nameEn: 'Mobility',
    description: 'Movimientos suaves para movilidad y recuperación.',
    defaultDurationMinutes: 30,
    isRestDay: false,
  },
  {
    id: 'rest',
    nameEs: 'Descanso',
    nameEn: 'Rest day',
    description: 'Día de recuperación sin temporizador.',
    defaultDurationMinutes: 45,
    isRestDay: true,
  },
];

type DailyWorkoutPlan = {
  routineId: RoutineId | null;
  durationMinutes: number;
  endsAt: number | null;
  pausedRemainingSeconds: number | null;
  completed: boolean;
};
type WeeklyWorkoutPlan = Record<WeekdayId, DailyWorkoutPlan>;
const WEEKLY_WORKOUT_STORAGE_KEY = 'stargym:weekly-workout-plan:v1';

type MemberMembership =
  | { status: 'loading' }
  | { status: 'active'; planName: string | null; endsAt: string | null }
  | { status: 'inactive' }
  | { status: 'error' };

type MobilePaymentSettings = {
  bankName: string;
  bankCode: string;
  accountHolder: string;
  phoneNumber: string;
  identityNumber: string;
  instructions: string;
  usdToVesRate: number | null;
};

function createDefaultWorkoutPlan(): WeeklyWorkoutPlan {
  const createDayPlan = (): DailyWorkoutPlan => ({
    routineId: null,
    durationMinutes: 45,
    endsAt: null,
    pausedRemainingSeconds: null,
    completed: false,
  });

  return {
    monday: createDayPlan(),
    tuesday: createDayPlan(),
    wednesday: createDayPlan(),
    thursday: createDayPlan(),
    friday: createDayPlan(),
    saturday: createDayPlan(),
    sunday: createDayPlan(),
  };
}

function isRoutineId(value: unknown): value is RoutineId {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseWorkoutRoutine(value: unknown): WorkoutRoutine {
  if (typeof value !== 'object' || value === null) {
    throw new Error('A workout routine is not an object.');
  }

  const row = value as Record<string, unknown>;
  if (
    typeof row.id !== 'string' ||
    !row.id ||
    typeof row.name_es !== 'string' ||
    !row.name_es.trim() ||
    typeof row.name_en !== 'string' ||
    typeof row.description !== 'string' ||
    typeof row.default_duration_minutes !== 'number' ||
    !Number.isInteger(row.default_duration_minutes) ||
    row.default_duration_minutes < 1 ||
    row.default_duration_minutes > 240 ||
    typeof row.is_rest_day !== 'boolean'
  ) {
    throw new Error('A workout routine has invalid data.');
  }

  return {
    id: row.id,
    nameEs: row.name_es,
    nameEn: row.name_en,
    description: row.description,
    defaultDurationMinutes: row.default_duration_minutes,
    isRestDay: row.is_rest_day,
  };
}

function parseDailyWorkoutPlan(value: unknown): DailyWorkoutPlan {
  if (typeof value !== 'object' || value === null) {
    throw new Error('A saved daily workout plan is not an object.');
  }

  const row = value as Record<string, unknown>;
  const routineValue = row.routineId;
  if (routineValue !== null && !isRoutineId(routineValue)) {
    throw new Error('A saved daily workout plan has an invalid routine.');
  }
  const durationMinutes = row.durationMinutes;
  if (
    typeof durationMinutes !== 'number' ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1 ||
    durationMinutes > 240
  ) {
    throw new Error('A saved daily workout plan has an invalid duration.');
  }
  const endsAtValue = row.endsAt;
  if (
    endsAtValue !== null &&
    (typeof endsAtValue !== 'number' || !Number.isFinite(endsAtValue))
  ) {
    throw new Error('A saved daily workout timer has an invalid end time.');
  }
  const pausedSecondsValue = row.pausedRemainingSeconds;
  if (
    pausedSecondsValue !== null &&
    (typeof pausedSecondsValue !== 'number' ||
      !Number.isInteger(pausedSecondsValue) ||
      pausedSecondsValue < 0)
  ) {
    throw new Error('A saved daily workout timer has an invalid paused time.');
  }
  const completed = row.completed;
  if (typeof completed !== 'boolean') {
    throw new Error('A saved daily workout plan has an invalid completion state.');
  }

  const routineId: RoutineId | null = routineValue === null ? null : routineValue;
  const endsAt: number | null = endsAtValue === null ? null : endsAtValue;
  const pausedRemainingSeconds: number | null =
    pausedSecondsValue === null ? null : pausedSecondsValue;
  const plan: DailyWorkoutPlan = {
    routineId,
    durationMinutes,
    endsAt,
    pausedRemainingSeconds,
    completed,
  };

  if (plan.endsAt !== null && plan.endsAt <= Date.now()) {
    return {
      ...plan,
      endsAt: null,
      pausedRemainingSeconds: 0,
      completed: true,
    };
  }

  return plan;
}

function parseWeeklyWorkoutPlan(value: unknown): WeeklyWorkoutPlan {
  if (typeof value !== 'object' || value === null) {
    throw new Error('The saved weekly workout plan is not an object.');
  }

  const row = value as Record<string, unknown>;
  return {
    monday: parseDailyWorkoutPlan(row.monday),
    tuesday: parseDailyWorkoutPlan(row.tuesday),
    wednesday: parseDailyWorkoutPlan(row.wednesday),
    thursday: parseDailyWorkoutPlan(row.thursday),
    friday: parseDailyWorkoutPlan(row.friday),
    saturday: parseDailyWorkoutPlan(row.saturday),
    sunday: parseDailyWorkoutPlan(row.sunday),
  };
}

function parseMemberMembership(
  value: unknown,
): { startsAt: string; endsAt: string | null; planName: string | null } {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Membership data is not an object.');
  }

  const row = value as Record<string, unknown>;
  if (
    row.status !== 'active' ||
    typeof row.starts_at !== 'string' ||
    (row.ends_at !== null && typeof row.ends_at !== 'string')
  ) {
    throw new Error('Membership data has an invalid shape.');
  }

  const relatedPlan = Array.isArray(row.membership_plans)
    ? row.membership_plans[0]
    : row.membership_plans;
  let planName: string | null = null;
  if (typeof relatedPlan === 'object' && relatedPlan !== null) {
    const plan = relatedPlan as Record<string, unknown>;
    if (typeof plan.name === 'string' && plan.name.trim()) planName = plan.name.trim();
  }

  return {
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    planName,
  };
}

async function loadMemberMembership(memberId: string): Promise<MemberMembership> {
  const { data, error } = await getSupabaseClient()
    .from('memberships')
    .select('status, starts_at, ends_at, membership_plans(name)')
    .eq('user_id', memberId)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw error;
  if (!data) return { status: 'inactive' };

  const membership = parseMemberMembership(data);
  const startsAt = Date.parse(membership.startsAt);
  const endsAt = membership.endsAt === null ? null : Date.parse(membership.endsAt);
  const now = Date.now();

  if (
    !Number.isFinite(startsAt) ||
    (endsAt !== null && !Number.isFinite(endsAt))
  ) {
    throw new Error('Membership dates are invalid.');
  }

  if (startsAt > now || (endsAt !== null && endsAt <= now)) {
    return { status: 'inactive' };
  }

  return { status: 'active', planName: membership.planName, endsAt: membership.endsAt };
}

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
  const [editProfileReturnTab, setEditProfileReturnTab] = useState<'profile' | 'preferences'>('profile');
  const [authenticated, setAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [authMode, setAuthMode] = useState<AuthMode>('welcome');
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberBirthDate, setMemberBirthDate] = useState('');
  const [memberAvatarUri, setMemberAvatarUri] = useState<string | null>(null);
  const [memberCoverUri, setMemberCoverUri] = useState<string | null>(null);
  const [memberTags, setMemberTags] = useState<MemberTagItem[]>([]);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [memberMembership, setMemberMembership] = useState<MemberMembership>({
    status: 'loading',
  });
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [language, setLanguage] = useState<Language>('es');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [appNotification, setAppNotification] = useState<{
    id: number;
    title: string;
    message?: string;
  } | null>(null);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSubmitting, setCouponSubmitting] = useState(false);
  const [activeCoupon, setActiveCoupon] = useState<ActiveCoupon | null>(null);
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notificationAnim = useRef(new Animated.Value(0)).current;
  const colors = isDark ? darkColors : lightColors;
  const styles = useMemo(() => createStyles(colors), [colors]);
  const t = (key: TranslationKey) => translate(language, key);

  const notify = (title: string, message?: string) => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }
    notificationAnim.setValue(0);
    setAppNotification({ id: Date.now(), title, message });
    Animated.spring(notificationAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 8,
    }).start();
    notificationTimerRef.current = setTimeout(() => {
      setAppNotification(null);
      notificationTimerRef.current = null;
    }, 3800);
  };

  useEffect(() => () => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !notificationsEnabled) return;

    let active = true;

    const checkAppVersion = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('app_releases')
          .select('latest_version, release_notes')
          .eq('id', 1)
          .maybeSingle();

        if (error || !data || !active) return;
        const latestVersion = typeof data.latest_version === 'string' ? data.latest_version.trim() : '';
        if (latestVersion && isNewerVersion(latestVersion, currentAppVersion)) {
          const notes = typeof data.release_notes === 'string' ? data.release_notes.trim() : '';
          notify(
            t('newVersionTitle'),
            notes || t('newVersionMessage').replace('{version}', latestVersion),
          );
        }
      } catch (error) {
        console.error('Unable to check for app updates.', error);
      }
    };

    void checkAppVersion();

    return () => {
      active = false;
    };
  }, [notificationsEnabled]);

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
        setMemberId(user.id);
        const fullName = user.user_metadata.full_name;
        const fallbackName = user.email?.split('@')[0] ?? '';
        setMemberName(
          typeof fullName === 'string' && fullName.trim()
            ? fullName.trim()
            : fallbackName,
        );
        setMemberEmail(user.email ?? '');
        const metadataPhone = user.user_metadata.phone;
        const metadataBirthDate = user.user_metadata.birth_date;
        setMemberPhone(typeof metadataPhone === 'string' ? metadataPhone : '');
        setMemberBirthDate(typeof metadataBirthDate === 'string' ? metadataBirthDate : '');
        if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') {
          setActiveTab('home');
        }
      } else {
        setMemberId(null);
        setMemberName('');
        setMemberEmail('');
        setMemberPhone('');
        setMemberBirthDate('');
        setMemberAvatarUri(null);
        setMemberCoverUri(null);
        setMemberTags([]);
        setActiveCoupon(null);
        if (event === 'SIGNED_OUT') {
          setAuthMode('welcome');
          setActiveTab('home');
        }
      }

      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!memberId || !isSupabaseConfigured) return;
    if (activeTab !== 'home' && activeTab !== 'plans' && activeTab !== 'payment') return;

    let active = true;

    const loadProfile = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('profiles')
          .select('full_name, phone, birth_date, avatar_url, cover_url')
          .eq('id', memberId)
          .maybeSingle();

        if (error) {
          const message = error.message?.toLowerCase() ?? '';
          if (error.code === '42703' || message.includes('column')) {
            const fallback = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', memberId)
              .maybeSingle();
            if (!fallback.error && fallback.data && active && fallback.data.full_name.trim()) {
              setMemberName(fallback.data.full_name.trim());
            }
            return;
          }
          console.error('Unable to load the member profile.', error);
          return;
        }

        if (!data) {
          console.error(`No profile row found for authenticated user ${memberId}.`);
          return;
        }

        if (!active) return;
        if (data.full_name.trim()) {
          setMemberName(data.full_name.trim());
        }
        setMemberPhone(typeof data.phone === 'string' ? data.phone : '');
        setMemberBirthDate(typeof data.birth_date === 'string' ? data.birth_date : '');
        if (typeof data.avatar_url === 'string' && data.avatar_url.trim()) {
          setMemberAvatarUri(data.avatar_url.trim());
        }
        if (typeof data.cover_url === 'string' && data.cover_url.trim()) {
          setMemberCoverUri(data.cover_url.trim());
        }
      } catch (error) {
        console.error('Unable to load the member profile.', error);
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [memberId]);

  useEffect(() => {
    if (!memberId) return;

    let active = true;

    const loadMemberImages = async () => {
      try {
        const [storedAvatar, storedCover] = await Promise.all([
          AsyncStorage.getItem(getMemberImageStorageKey('avatar', memberId)),
          AsyncStorage.getItem(getMemberImageStorageKey('cover', memberId)),
        ]);
        if (active) {
          setMemberAvatarUri(storedAvatar);
          setMemberCoverUri(storedCover);
        }
      } catch (error) {
        console.error('Unable to load the member profile photos.', error);
      }
    };

    void loadMemberImages();

    return () => {
      active = false;
    };
  }, [memberId]);

  useEffect(() => {
    if (!memberId || !isSupabaseConfigured) return;
    if (activeTab !== 'home' && activeTab !== 'plans' && activeTab !== 'payment') return;

    let active = true;

    const loadLatestCoupon = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data: globalCoupon, error: globalError } = await supabase
          .from('coupons')
          .select('code, discount_type, discount_value, expires_at')
          .eq('is_active', true)
          .eq('apply_to_all', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (
          !globalError
          && globalCoupon
          && active
          && typeof globalCoupon.code === 'string'
          && (globalCoupon.discount_type === 'percent' || globalCoupon.discount_type === 'fixed')
          && (!globalCoupon.expires_at || Date.parse(globalCoupon.expires_at) > Date.now())
        ) {
          setActiveCoupon({
            code: globalCoupon.code,
            discountType: globalCoupon.discount_type,
            discountValue: Number(globalCoupon.discount_value),
          });
          return;
        }

        const { data, error } = await supabase
          .from('coupon_redemptions')
          .select('redeemed_at, coupons(code, discount_type, discount_value)')
          .eq('user_id', memberId)
          .order('redeemed_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (!active) return;
        if (error || !data) {
          setActiveCoupon(null);
          return;
        }
        const couponRow = Array.isArray(data.coupons) ? data.coupons[0] : data.coupons;
        if (
          couponRow
          && typeof couponRow.code === 'string'
          && (couponRow.discount_type === 'percent' || couponRow.discount_type === 'fixed')
        ) {
          setActiveCoupon({
            code: couponRow.code,
            discountType: couponRow.discount_type,
            discountValue: Number(couponRow.discount_value),
          });
        } else {
          setActiveCoupon(null);
        }
      } catch (error) {
        console.error('Unable to load redeemed coupon.', error);
      }
    };

    void loadLatestCoupon();

    const supabase = getSupabaseClient();
    const couponChannel = supabase
      .channel(`coupons-sync-${memberId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'coupons' },
        () => {
          void loadLatestCoupon();
        },
      )
      .subscribe();

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void loadLatestCoupon();
      }
    });

    return () => {
      active = false;
      void supabase.removeChannel(couponChannel);
      appStateSubscription.remove();
    };
  }, [activeTab, memberId]);

  useEffect(() => {
    if (!memberId || !isSupabaseConfigured) return;
    if (activeTab !== 'profile' && activeTab !== 'home') return;

    let active = true;

    const loadMemberTags = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('profile_tags')
          .select('id, member_tags(id, name, color, icon_url)')
          .eq('user_id', memberId)
          .order('created_at', { ascending: false });

        if (error || !active) return;
        const parsed: MemberTagItem[] = [];
        for (const row of data ?? []) {
          const tag = Array.isArray(row.member_tags) ? row.member_tags[0] : row.member_tags;
          if (tag && typeof tag.id === 'string' && typeof tag.name === 'string') {
            parsed.push({
              id: tag.id,
              name: tag.name,
              color: typeof tag.color === 'string' && tag.color ? tag.color : '#7540c9',
              iconUrl: typeof tag.icon_url === 'string' && tag.icon_url ? tag.icon_url : null,
            });
          }
        }
        setMemberTags(parsed);
      } catch (error) {
        console.error('Unable to load member tags.', error);
      }
    };

    void loadMemberTags();

    return () => {
      active = false;
    };
  }, [activeTab, memberId]);

  const updateMemberImage = async (kind: MemberImageKind, nextUri: string | null) => {
    let persistedUri = nextUri;

    if (memberId && isSupabaseConfigured) {
      const supabase = getSupabaseClient();
      const filePath = `${memberId}/${kind}.jpg`;
      const column = kind === 'avatar' ? 'avatar_url' : 'cover_url';

      if (nextUri) {
        const base64Match = /^data:image\/[^;]+;base64,(.+)$/.exec(nextUri);
        if (base64Match?.[1]) {
          const bytes = decodeBase64ToUint8Array(base64Match[1]);
          const { error: uploadError } = await supabase.storage
            .from('profile-media')
            .upload(filePath, bytes, {
              contentType: 'image/jpeg',
              upsert: true,
            });
          if (!uploadError) {
            const { data: publicData } = supabase.storage
              .from('profile-media')
              .getPublicUrl(filePath);
            persistedUri = `${publicData.publicUrl}?t=${Date.now()}`;
          }
        }
        await supabase
          .from('profiles')
          .update({ [column]: persistedUri })
          .eq('id', memberId);
      } else {
        await supabase.storage.from('profile-media').remove([filePath]);
        await supabase
          .from('profiles')
          .update({ [column]: null })
          .eq('id', memberId);
      }
    }

    if (kind === 'avatar') {
      setMemberAvatarUri(persistedUri);
    } else {
      setMemberCoverUri(persistedUri);
    }
    if (memberId) {
      const key = getMemberImageStorageKey(kind, memberId);
      try {
        if (persistedUri) {
          await AsyncStorage.setItem(key, persistedUri);
        } else {
          await AsyncStorage.removeItem(key);
        }
      } catch (storageError) {
        console.error('Unable to cache member photo locally.', storageError);
      }
    }
    if (persistedUri) {
      notify(t('saved'), t('photoUpdatedNotification'));
    } else {
      notify(t('saved'), t('photoRemovedNotification'));
    }
  };

  useEffect(() => {
    if (activeTab !== 'home' && activeTab !== 'profile') return;

    if (!memberId || !isSupabaseConfigured) {
      setMemberMembership({ status: 'inactive' });
      return;
    }

    let active = true;
    setMemberMembership({ status: 'loading' });

    const loadMembership = async () => {
      try {
        const membership = await loadMemberMembership(memberId);
        if (active) setMemberMembership(membership);
      } catch (error) {
        console.error('Unable to load the member membership.', error);
        if (active) setMemberMembership({ status: 'error' });
      }
    };

    void loadMembership();

    return () => {
      active = false;
    };
  }, [activeTab, memberId]);

  const theme = useMemo(
    () => ({
      colors,
      isDark,
      toggleTheme: () => setIsDark((previous) => !previous),
      language,
      setLanguage,
      notificationsEnabled,
      setNotificationsEnabled,
      notify,
      openCouponsModal: () => {
        setCouponError('');
        setCouponModalOpen(true);
      },
    }),
    [colors, isDark, language, notificationsEnabled],
  );

  const continueAuth = async ({
    mode,
    fullName,
    phone,
    birthDate,
    email,
    password,
  }: AuthCredentials) => {
    const supabase = getSupabaseClient();

    if (mode === 'register') {
      const cleanPhone = normalizePhoneNumber(phone);
      const { data: conflictField, error: availabilityError } = await supabase.rpc(
        'check_registration_availability',
        {
          p_full_name: fullName,
          p_phone: cleanPhone,
          p_email: email,
        },
      );

      if (availabilityError) throw availabilityError;
      if (conflictField === 'name') {
        throw new Error(t('nameAlreadyLinked'));
      }
      if (conflictField === 'phone') {
        throw new Error(t('phoneAlreadyLinked'));
      }
      if (conflictField === 'email') {
        throw new Error(t('emailAlreadyLinked'));
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: cleanPhone,
            birth_date: birthDate,
          },
        },
      });

      if (error) {
        if (isDuplicatePhoneError(error)) {
          throw new Error(t('phoneAlreadyLinked'));
        }
        const msg = error.message?.toLowerCase() ?? '';
        if (msg.includes('already registered') || msg.includes('user_already_exists')) {
          throw new Error(t('emailAlreadyLinked'));
        }
        if (msg.includes('profiles_full_name_unique_idx')) {
          throw new Error(t('nameAlreadyLinked'));
        }
        throw error;
      }

      notify(t('accountCreatedTitle'), t('accountCreatedMessage'));
      if (!data.session) {
        setAuthMode('login');
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const handleRedeemCoupon = async () => {
    if (couponSubmitting) return;
    const cleanCode = couponCodeInput.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) {
      setCouponError(t('couponRequired'));
      return;
    }

    setCouponSubmitting(true);
    setCouponError('');
    try {
      const { data, error } = await getSupabaseClient().rpc('redeem_coupon', {
        p_code: cleanCode,
      });
      if (error) {
        const msg = error.message ?? '';
        if (msg.includes('COUPON_NOT_FOUND')) {
          setCouponError(t('couponNotFound'));
        } else if (msg.includes('COUPON_INACTIVE')) {
          setCouponError(t('couponInactive'));
        } else if (msg.includes('COUPON_EXPIRED')) {
          setCouponError(t('couponExpired'));
        } else if (msg.includes('COUPON_MAX_USES')) {
          setCouponError(t('couponMaxUses'));
        } else if (msg.includes('COUPON_ALREADY_REDEEMED')) {
          setCouponError(t('couponAlreadyRedeemed'));
        } else {
          setCouponError(t('couponRedeemFailed'));
        }
        return;
      }

      const row = Array.isArray(data) ? data[0] : data;
      const discountType = row?.discount_type === 'fixed' ? 'fixed' : 'percent';
      const discountValue = Number(row?.discount_value ?? 0);
      const redeemedCode = typeof row?.code === 'string' ? row.code : cleanCode;

      setActiveCoupon({
        code: redeemedCode,
        discountType,
        discountValue,
      });
      setCouponCodeInput('');
      setCouponModalOpen(false);
      notify(
        t('couponRedeemedTitle'),
        discountType === 'percent'
          ? `${redeemedCode} · ${discountValue}%`
          : `${redeemedCode} · USD ${discountValue.toFixed(2)}`,
      );
    } catch (error) {
      console.error('Unable to redeem coupon.', error);
      setCouponError(t('couponRedeemFailed'));
    } finally {
      setCouponSubmitting(false);
    }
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
            {appNotification && (
              <Animated.View
                style={[
                  styles.appNotificationToastWrap,
                  {
                    opacity: notificationAnim,
                    transform: [
                      {
                        translateY: notificationAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-24, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="alert"
                  onPress={() => setAppNotification(null)}
                  style={styles.appNotificationToast}
                >
                  <View style={styles.appNotificationBadge}>
                    <Ionicons name="checkmark" size={18} color="#0C0912" />
                  </View>
                  <View style={styles.appNotificationCopy}>
                    <Text style={styles.appNotificationTitle}>{appNotification.title}</Text>
                    {appNotification.message ? (
                      <Text style={styles.appNotificationMessage}>{appNotification.message}</Text>
                    ) : null}
                  </View>
                  <Ionicons name="close" size={18} color="rgba(255, 255, 255, 0.78)" />
                </Pressable>
              </Animated.View>
            )}
            <Modal
              animationType="fade"
              onRequestClose={() => setCouponModalOpen(false)}
              transparent
              visible={couponModalOpen}
            >
              <View style={styles.couponModalBackdrop}>
                <View style={styles.couponModalCard}>
                  <View style={styles.couponModalHeader}>
                    <Text style={styles.couponModalTitle}>{t('redeemCoupon')}</Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setCouponModalOpen(false)}
                      hitSlop={8}
                    >
                      <Ionicons name="close" size={20} color={colors.muted} />
                    </Pressable>
                  </View>
                  <Text style={styles.couponModalSubtitle}>{t('redeemCouponSubtitle')}</Text>
                  {activeCoupon && (
                    <View style={styles.couponActiveBanner}>
                      <Ionicons name="ticket" size={16} color={colors.greenAccent} />
                      <Text style={styles.couponActiveText}>
                        {t('activeCouponLabel')}: {activeCoupon.code} (
                        {activeCoupon.discountType === 'percent'
                          ? `${activeCoupon.discountValue}%`
                          : `USD ${activeCoupon.discountValue.toFixed(2)}`}
                        )
                      </Text>
                    </View>
                  )}
                  <AuthField
                    label={t('couponCodeLabel')}
                    placeholder={t('couponCodePlaceholder')}
                    value={couponCodeInput}
                    onChangeText={(value) => {
                      setCouponCodeInput(value.toUpperCase());
                      setCouponError('');
                    }}
                    icon="ticket-outline"
                    autoCapitalize="characters"
                  />
                  {couponError ? (
                    <Text accessibilityRole="alert" style={styles.authError}>{couponError}</Text>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    disabled={couponSubmitting}
                    onPress={() => void handleRedeemCoupon()}
                    style={[styles.authPrimaryButton, styles.saveProfileButton]}
                  >
                    <Text style={styles.authPrimaryText}>
                      {couponSubmitting ? t('redeemingCoupon') : t('redeemCouponAction')}
                    </Text>
                    {!couponSubmitting && (
                      <Ionicons name="checkmark" size={18} color={colors.background} />
                    )}
                  </Pressable>
                </View>
              </View>
            </Modal>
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
                  <ScreenTransition key={activeTab}>
                    {activeTab === 'home' && (
                      <HomeScreen
                        memberName={memberName}
                        membership={memberMembership}
                        onOpenClasses={() => setActiveTab('classes')}
                        onOpenPlans={() => setActiveTab('plans')}
                        onOpenTraining={() => setActiveTab('training')}
                      />
                    )}
                    {activeTab === 'classes' && <ClassesScreen />}
                    {activeTab === 'training' && (
                      <TrainingScreen memberId={memberId ?? 'local'} />
                    )}
                    {activeTab === 'plans' && (
                      <PlansScreen
                        activeCoupon={activeCoupon}
                        onSelectPlan={(plan) => {
                          setSelectedPlan(plan);
                          setActiveTab('payment');
                        }}
                      />
                    )}
                    {activeTab === 'payment' && selectedPlan && (
                      <PaymentScreen
                        activeCoupon={activeCoupon}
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
                        memberPhone={memberPhone}
                        memberBirthDate={memberBirthDate}
                        memberAvatarUri={memberAvatarUri}
                        memberCoverUri={memberCoverUri}
                        memberTags={memberTags}
                        membership={memberMembership}
                        onUpdateAvatar={(uri) => updateMemberImage('avatar', uri)}
                        onUpdateCover={(uri) => updateMemberImage('cover', uri)}
                        onOpenPreferences={() => setActiveTab('preferences')}
                        onOpenEditProfile={() => {
                          setEditProfileReturnTab('profile');
                          setActiveTab('editProfile');
                        }}
                        onOpenSupport={() => setActiveTab('support')}
                        onSignOut={signOut}
                      />
                    )}
                    {activeTab === 'preferences' && (
                      <PreferencesScreen
                        onBack={() => setActiveTab('profile')}
                        onEditProfile={() => {
                          setEditProfileReturnTab('preferences');
                          setActiveTab('editProfile');
                        }}
                      />
                    )}
                    {activeTab === 'editProfile' && (
                      <EditProfileScreen
                        memberName={memberName}
                        memberEmail={memberEmail}
                        memberPhone={memberPhone}
                        memberBirthDate={memberBirthDate}
                        memberAvatarUri={memberAvatarUri}
                        memberCoverUri={memberCoverUri}
                        onUpdateAvatar={(uri) => updateMemberImage('avatar', uri)}
                        onUpdateCover={(uri) => updateMemberImage('cover', uri)}
                        onBack={() => setActiveTab(editProfileReturnTab)}
                        onSave={async (name, email, phone, birthDate) => {
                          const supabase = getSupabaseClient();
                          const {
                            data: { user },
                            error: userError,
                          } = await supabase.auth.getUser();

                          if (userError) throw userError;
                          if (!user) throw new Error('No authenticated user is available.');

                          const cleanPhone = phone ? normalizePhoneNumber(phone) : '';
                          if (cleanPhone && cleanPhone !== normalizePhoneNumber(memberPhone)) {
                            const { data: phoneTaken, error: phoneCheckError } = await supabase.rpc(
                              'is_phone_registered',
                              { p_phone: cleanPhone },
                            );
                            if (phoneCheckError) throw phoneCheckError;
                            if (phoneTaken) {
                              throw new Error(t('phoneAlreadyLinked'));
                            }
                          }

                          const { data, error } = await supabase
                            .from('profiles')
                            .update({
                              full_name: name,
                              phone: cleanPhone || null,
                              birth_date: birthDate || null,
                            })
                            .eq('id', user.id)
                            .select('id')
                            .maybeSingle();

                          if (error) {
                            if (isDuplicatePhoneError(error)) {
                              throw new Error(t('phoneAlreadyLinked'));
                            }
                            throw error;
                          }
                          if (!data) {
                            throw new Error('The authenticated profile could not be updated.');
                          }

                          setMemberName(name);
                          setMemberEmail(email);
                          setMemberPhone(cleanPhone);
                          setMemberBirthDate(birthDate);
                          setActiveTab('profile');
                        }}
                      />
                    )}
                  </ScreenTransition>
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

function ScreenTransition({ children }: { children: ReactNode }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    });
    animation.start();

    return () => animation.stop();
  }, [progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  });

  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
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
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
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
    const parsedBirthDate = isRegister ? parseBirthDateToIso(birthDate) : '';
    if (isRegister && !name.trim()) {
      setError(t('nameRequired'));
      return;
    }
    if (isRegister && !isValidPhoneNumber(phone)) {
      setError(t('invalidPhone'));
      return;
    }
    if (isRegister && !parsedBirthDate) {
      setError(t('invalidBirthDate'));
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
        phone: isRegister ? normalizePhoneNumber(phone) : '',
        birthDate: parsedBirthDate ?? '',
        email: cleanEmail,
        password,
      });
    } catch (submitError) {
      console.error('Supabase authentication request failed.', submitError);
      const message =
        submitError instanceof Error && submitError.message
          ? submitError.message
          : t('authErrorFallback');
      setError(
        message === t('phoneAlreadyLinked')
        || message === t('nameAlreadyLinked')
        || message === t('emailAlreadyLinked')
          ? message
          : `${t('authError')}: ${message}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.authKeyboardView}
    >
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
        <View style={styles.headerActions}>
          <WhatsAppSupportButton />
          <LanguageToggle />
          <ThemeToggle />
        </View>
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
            <>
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
                label={t('phone')}
                placeholder={t('phonePlaceholder')}
                value={phone}
                onChangeText={(value) => {
                  setPhone(value);
                  setError('');
                }}
                icon="call-outline"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
              />
              <AuthField
                label={t('birthDate')}
                placeholder={t('birthDatePlaceholder')}
                value={birthDate}
                onChangeText={(value) => {
                  setBirthDate(formatBirthDateInput(value));
                  setError('');
                }}
                icon="calendar-outline"
                keyboardType="number-pad"
                maxLength={10}
              />
            </>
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
    </KeyboardAvoidingView>
  );
}

function AuthField({
  label,
  icon,
  secureTextEntry,
  ...inputProps
}: {
  label: string;
  icon: IconName;
} & ComponentProps<typeof TextInput>) {
  const { colors, styles } = useAppTheme();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPasswordField = Boolean(secureTextEntry);

  return (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons name={icon} size={18} color={colors.muted} />
        <TextInput
          {...inputProps}
          secureTextEntry={isPasswordField && !passwordVisible}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.greenAccent}
          style={styles.authInput}
        />
        {isPasswordField && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setPasswordVisible((visible) => !visible)}
          >
            <Ionicons
              name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function Header() {
  const { colors, styles, notificationsEnabled, t, openCouponsModal } = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Ionicons name="sparkles" size={17} color={colors.background} />
        </View>
        <Text style={styles.brandName}>STARGYM</Text>
      </View>
      <View style={styles.headerActions}>
        <WhatsAppSupportButton />
        <LanguageToggle />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('redeemCoupon')}
          onPress={openCouponsModal}
          style={styles.themeButton}
        >
          <Ionicons name="ticket-outline" size={19} color={colors.greenAccent} />
        </Pressable>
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

function LanguageToggle() {
  const { colors, language, setLanguage, styles, t } = useAppTheme();
  const nextLanguage: Language = language === 'es' ? 'en' : 'es';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('language')}: ${nextLanguage === 'es' ? t('spanish') : t('english')}`}
      onPress={() => setLanguage(nextLanguage)}
      style={styles.languageButton}
    >
      <Ionicons name="globe-outline" size={15} color={colors.text} />
      <Text style={styles.languageButtonText}>{language.toUpperCase()}</Text>
    </Pressable>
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

function WhatsAppSupportButton() {
  const { colors, styles, t } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('whatsappCta')}
      onPress={() => void openSupportWhatsApp(t)}
      style={styles.whatsappSupportButton}
    >
      <Ionicons name="logo-whatsapp" size={19} color={colors.greenAccent} />
      <Text style={styles.whatsappSupportText}>{t('supportShort')}</Text>
    </Pressable>
  );
}

function HomeScreen({
  memberName,
  membership,
  onOpenClasses,
  onOpenPlans,
  onOpenTraining,
}: {
  memberName: string;
  membership: MemberMembership;
  onOpenClasses: () => void;
  onOpenPlans: () => void;
  onOpenTraining: () => void;
}) {
  const { colors, styles, t, language } = useAppTheme();
  const { classes, isLoading, hasLoadError, retryLoad } = useUpcomingClasses();
  const { bookingClassId, notice, reserveClass } = useReserveClass();
  const maskMotion = useRef(new Animated.Value(0)).current;
  const membershipName = membership.status === 'active'
    ? membership.planName ?? t('membershipActiveStatus')
    : membership.status === 'inactive'
      ? t('membershipInactive')
      : membership.status === 'loading'
        ? t('membershipChecking')
        : t('membershipUnavailable');
  const membershipEyebrow = membership.status === 'active'
    ? t('activeMembership')
    : t('membership');
  const weekdays = language === 'es'
    ? ['L', 'M', 'X', 'J', 'V', 'S', 'D']
    : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(maskMotion, {
          toValue: 1,
          duration: 4800,
          useNativeDriver: true,
        }),
        Animated.timing(maskMotion, {
          toValue: 0,
          duration: 4800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => animation.stop();
  }, [maskMotion]);

  const maskImageOffset = maskMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [-18, 18],
  });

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
          <View style={styles.heroActionGroup}>
            {Platform.OS === 'web' ? (
              <Text style={styles.heroTitle}>{t('workoutTitle')}</Text>
            ) : (
              <View style={styles.heroTitleMaskFrame}>
                <View style={styles.heroTitleMaskContent}>
                  <Text
                    accessible={false}
                    pointerEvents="none"
                    style={[styles.heroTitle, styles.heroTitleMaskBase]}
                  >
                    {t('workoutTitle')}
                  </Text>
                  <MaskedView
                    accessibilityLabel={t('workoutTitle')}
                    style={styles.heroTitleMask}
                    maskElement={
                      <Text style={[styles.heroTitle, styles.heroTitleMaskText]}>
                        {t('workoutTitle')}
                      </Text>
                    }
                  >
                    <View style={styles.heroTitleMaskFill}>
                      <Animated.Image
                        source={{ uri: heroImage }}
                        resizeMode="cover"
                        style={[
                          styles.heroTitleMaskImage,
                          { opacity: 0.42, transform: [{ translateX: maskImageOffset }] },
                        ]}
                      />
                      <View style={styles.heroTitleMaskTint} />
                    </View>
                  </MaskedView>
                </View>
              </View>
            )}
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
          <Text style={styles.cardEyebrow}>{membershipEyebrow}</Text>
          <Text style={styles.membershipName}>{membershipName}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            membership.status === 'active'
              ? t('viewPass')
              : membership.status === 'inactive'
                ? t('choosePlan')
                : membership.status === 'loading'
                  ? t('membershipChecking')
                  : t('membershipUnavailable')
          }
          disabled={membership.status === 'loading' || membership.status === 'error'}
          onPress={() => {
            if (membership.status === 'active') {
              Alert.alert(
                t('passTitle'),
                `${membership.planName ?? t('membershipActiveStatus')} · ${t('activeMembership')}`,
              );
            } else if (membership.status === 'inactive') {
              onOpenPlans();
            }
          }}
          style={styles.membershipAction}
        >
          <Ionicons
            name={membership.status === 'active' ? 'qr-code-outline' : 'pricetag-outline'}
            size={20}
            color={colors.text}
          />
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
      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.eyebrow}>{t('ourPurpose')}</Text>
          <Text style={styles.sectionTitle}>{t('missionVisionTitle')}</Text>
        </View>
      </View>
      <View style={styles.missionVisionGrid}>
        <View style={styles.missionVisionCard}>
          <View style={styles.missionVisionHeader}>
            <View style={styles.missionVisionIcon}>
              <Ionicons name="compass-outline" size={18} color={colors.greenAccent} />
            </View>
            <Text style={styles.missionVisionTitle}>{t('missionTitle')}</Text>
          </View>
          <Text style={styles.missionVisionText}>{t('missionBody')}</Text>
        </View>
        <View style={styles.missionVisionCard}>
          <View style={styles.missionVisionHeader}>
            <View style={styles.missionVisionIcon}>
              <Ionicons name="eye-outline" size={18} color={colors.purple} />
            </View>
            <Text style={styles.missionVisionTitle}>{t('visionTitle')}</Text>
          </View>
          <Text style={styles.missionVisionText}>{t('visionBody')}</Text>
        </View>
      </View>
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

type PlanDurationOption = '1month' | '3months' | '1year';

function getPlanDurationPrice(plan: MembershipPlan, duration: PlanDurationOption) {
  const monthlyBase = plan.billingPeriod === 'year' ? plan.price / 12 : plan.price;
  const multiplier = duration === '1year' ? 12 : duration === '3months' ? 3 : 1;
  return Math.round(monthlyBase * multiplier * 100) / 100;
}

function getPlanPeriodLabel(billingPeriod: string, t: (key: TranslationKey) => string) {
  if (billingPeriod === 'year') return t('perYear');
  if (billingPeriod === '3months') return t('per3Months');
  return t('perMonth');
}

function PlansScreen({
  activeCoupon,
  onSelectPlan,
}: {
  activeCoupon: ActiveCoupon | null;
  onSelectPlan: (plan: MembershipPlan) => void;
}) {
  const { colors, styles, language, t } = useAppTheme();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [openMenuPlanId, setOpenMenuPlanId] = useState<string | null>(null);
  const [selectedDurations, setSelectedDurations] = useState<Record<string, PlanDurationOption>>({});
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
      {activeCoupon && (
        <View style={styles.couponActiveBanner}>
          <Ionicons name="ticket" size={16} color={colors.greenAccent} />
          <Text style={styles.couponActiveText}>
            {t('activeCouponLabel')}: {activeCoupon.code} (
            {activeCoupon.discountType === 'percent'
              ? `-${activeCoupon.discountValue}%`
              : `-USD ${activeCoupon.discountValue.toFixed(2)}`}
            )
          </Text>
        </View>
      )}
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
        plans.map((plan) => {
          const defaultDuration: PlanDurationOption = plan.billingPeriod === 'year' ? '1year' : '1month';
          const selectedDuration = selectedDurations[plan.id] ?? defaultDuration;
          const durationPrice = getPlanDurationPrice(plan, selectedDuration);
          const finalPrice = applyCouponDiscount(durationPrice, activeCoupon);
          const hasDiscount = activeCoupon !== null && finalPrice < durationPrice;
          const isMenuOpen = openMenuPlanId === plan.id;
          const selectedDurationLabel = selectedDuration === '1year'
            ? t('duration1Year')
            : selectedDuration === '3months'
              ? t('duration3Months')
              : t('duration1Month');
          const effectiveBillingPeriod = selectedDuration === '1year'
            ? 'year'
            : selectedDuration === '3months'
              ? '3months'
              : 'month';
          return (
          <View key={plan.id} style={styles.planCard}>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planDescription}>{plan.description}</Text>
            <View style={styles.planPriceRow}>
              {hasDiscount && (
                <Text style={styles.planOriginalPrice}>
                  {durationPrice.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
                    maximumFractionDigits: 2,
                  })}
                </Text>
              )}
              <Text style={styles.planPrice}>
                {finalPrice.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
                  maximumFractionDigits: 2,
                })}
              </Text>
              <View style={styles.planPriceDetails}>
                <Text style={styles.planCurrency}>{plan.currency}</Text>
                <Text style={styles.planPeriod}>
                  {getPlanPeriodLabel(effectiveBillingPeriod, t)}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setOpenMenuPlanId(isMenuOpen ? null : plan.id)}
              style={styles.planDurationToggle}
            >
              <Text style={styles.planDurationToggleText}>
                {t('planDurationLabel')}: {selectedDurationLabel}
              </Text>
              <Ionicons
                name={isMenuOpen ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={colors.purple}
              />
            </Pressable>
            {isMenuOpen && (
              <View style={styles.planDurationMenu}>
                {([
                  { id: '1month', label: t('duration1Month') },
                  { id: '3months', label: t('duration3Months') },
                  { id: '1year', label: t('duration1Year') },
                ] as const).map((option) => {
                  const selected = selectedDuration === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setSelectedDurations((prev) => ({ ...prev, [plan.id]: option.id }));
                        setOpenMenuPlanId(null);
                      }}
                      style={[
                        styles.planDurationOption,
                        selected && styles.planDurationOptionSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.planDurationOptionText,
                          selected && styles.planDurationOptionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
            <View style={styles.planDivider} />
            {plan.benefits.map((benefit, index) => (
              <View key={`${plan.id}-${index}`} style={styles.planBenefit}>
                <Ionicons name="checkmark-circle" size={17} color={colors.greenAccent} />
                <Text style={styles.planBenefitText}>{benefit}</Text>
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                onSelectPlan({
                  ...plan,
                  price: durationPrice,
                  billingPeriod: effectiveBillingPeriod,
                })
              }
              style={styles.planButton}
            >
              <Text style={styles.planButtonText}>{t('choosePlan')}</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.background} />
            </Pressable>
          </View>
          );
        })
      )}
      <View style={styles.bottomSpacer} />
    </>
  );
}

function PaymentScreen({
  activeCoupon,
  plan,
  onBack,
}: {
  activeCoupon: ActiveCoupon | null;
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

  const effectivePrice = applyCouponDiscount(plan.price, activeCoupon);
  const hasDiscount = activeCoupon !== null && effectivePrice < plan.price;
  const originalPriceFormatted = plan.price.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
    maximumFractionDigits: 2,
  });
  const price = effectivePrice.toLocaleString(language === 'es' ? 'es-VE' : 'en-US', {
    maximumFractionDigits: 2,
  });
  const exchangeRate = settings?.usdToVesRate ?? null;
  const convertedPrice =
    exchangeRate === null ? null : effectivePrice * exchangeRate;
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
      hasDiscount && activeCoupon ? `Cupón aplicado: ${activeCoupon.code}` : null,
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
          {hasDiscount && (
            <Text style={styles.planOriginalPrice}>{originalPriceFormatted}</Text>
          )}
          <Text style={styles.planPrice}>{price}</Text>
          <View style={styles.planPriceDetails}>
            <Text style={styles.planCurrency}>{plan.currency}</Text>
            <Text style={styles.planPeriod}>
              {getPlanPeriodLabel(plan.billingPeriod, t)}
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

function getCurrentWeekday(): WeekdayId {
  const weekdaysByDateIndex: WeekdayId[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return weekdaysByDateIndex[new Date().getDay()] ?? 'monday';
}

function formatRoutineTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function TrainingScreen({ memberId }: { memberId: string }) {
  const { colors, styles, t, language } = useAppTheme();
  const storageKey = `${WEEKLY_WORKOUT_STORAGE_KEY}:${memberId}`;
  const [selectedDay, setSelectedDay] = useState<WeekdayId>(getCurrentWeekday);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyWorkoutPlan>(createDefaultWorkoutPlan);
  const [routines, setRoutines] = useState<WorkoutRoutine[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
  const [hasSaveError, setHasSaveError] = useState(false);
  const [durationDraft, setDurationDraft] = useState('45');
  const [currentTime, setCurrentTime] = useState(Date.now);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const selectedPlan = weeklyPlan[selectedDay];
  const routineOptions = routines.map((routine) => ({
    ...routine,
    label: language === 'es' || !routine.nameEn.trim() ? routine.nameEs : routine.nameEn,
  }));
  const dayLabels: Record<WeekdayId, string> = language === 'es'
    ? {
        monday: 'Lun',
        tuesday: 'Mar',
        wednesday: 'Mié',
        thursday: 'Jue',
        friday: 'Vie',
        saturday: 'Sáb',
        sunday: 'Dom',
      }
    : {
        monday: 'Mon',
        tuesday: 'Tue',
        wednesday: 'Wed',
        thursday: 'Thu',
        friday: 'Fri',
        saturday: 'Sat',
        sunday: 'Sun',
      };

  useEffect(() => {
    let active = true;
    setLoadState('loading');
    setLoadedStorageKey(null);

    const loadWorkoutPlan = async () => {
      try {
        const savedPlan = await AsyncStorage.getItem(storageKey);
        let availableRoutines: WorkoutRoutine[];
        if (isSupabaseConfigured) {
          const { data, error } = await getSupabaseClient()
            .from('workout_routines')
            .select('id, name_es, name_en, description, default_duration_minutes, is_rest_day')
            .eq('is_active', true)
            .order('sort_order', { ascending: true })
            .order('name_es', { ascending: true });
          if (error) throw error;
          availableRoutines = (data ?? []).map(parseWorkoutRoutine);
        } else {
          availableRoutines = FALLBACK_WORKOUT_ROUTINES;
        }

        const loadedPlan = savedPlan === null
          ? createDefaultWorkoutPlan()
          : parseWeeklyWorkoutPlan(JSON.parse(savedPlan));
        const availableRoutineIds = new Set(availableRoutines.map((routine) => routine.id));
        const plan = { ...loadedPlan };
        for (const day of WEEKDAY_IDS) {
          const dayPlan = plan[day];
          if (dayPlan.routineId !== null && !availableRoutineIds.has(dayPlan.routineId)) {
            plan[day] = {
              ...dayPlan,
              routineId: null,
              endsAt: null,
              pausedRemainingSeconds: null,
              completed: false,
            };
          }
        }

        if (active) {
          setRoutines(availableRoutines);
          setWeeklyPlan(plan);
          setLoadedStorageKey(storageKey);
          setLoadState('ready');
        }
      } catch (error) {
        console.error('Unable to load the saved weekly workout plan.', error);
        if (active) setLoadState('error');
      }
    };

    void loadWorkoutPlan();
    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (loadState !== 'ready' || loadedStorageKey !== storageKey) return;

    let active = true;
    const savedPlan = JSON.stringify(weeklyPlan);
    saveQueue.current = saveQueue.current.then(async () => {
      try {
        await AsyncStorage.setItem(storageKey, savedPlan);
        if (active) setHasSaveError(false);
      } catch (error) {
        console.error('Unable to save the weekly workout plan.', error);
        if (active) setHasSaveError(true);
      }
    });

    return () => {
      active = false;
    };
  }, [loadState, loadedStorageKey, storageKey, weeklyPlan]);

  useEffect(() => {
    if (loadState === 'ready') {
      setDurationDraft(String(selectedPlan.durationMinutes));
    }
  }, [loadState, selectedDay, selectedPlan.durationMinutes]);

  const hasRunningTimer = WEEKDAY_IDS.some((day) => weeklyPlan[day].endsAt !== null);
  useEffect(() => {
    if (loadState !== 'ready' || !hasRunningTimer) return;

    const intervalId = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);
      setWeeklyPlan((currentPlan) => {
        let changed = false;
        const nextPlan = { ...currentPlan };

        for (const day of WEEKDAY_IDS) {
          const dailyPlan = currentPlan[day];
          if (dailyPlan.endsAt !== null && dailyPlan.endsAt <= now) {
            nextPlan[day] = {
              ...dailyPlan,
              endsAt: null,
              pausedRemainingSeconds: 0,
              completed: true,
            };
            changed = true;
          }
        }

        return changed ? nextPlan : currentPlan;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [hasRunningTimer, loadState]);

  const updateSelectedPlan = (changes: Partial<DailyWorkoutPlan>) => {
    setWeeklyPlan((currentPlan) => ({
      ...currentPlan,
      [selectedDay]: { ...currentPlan[selectedDay], ...changes },
    }));
  };

  const handleDurationChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 3);
    setDurationDraft(digits);
    const durationMinutes = Number(digits);
    if (digits && durationMinutes >= 1 && durationMinutes <= 240) {
      updateSelectedPlan({
        durationMinutes,
        endsAt: null,
        pausedRemainingSeconds: null,
        completed: false,
      });
    }
  };

  const durationMinutes = Number(durationDraft);
  const isDurationValid =
    /^\d+$/.test(durationDraft) &&
    durationMinutes >= 1 &&
    durationMinutes <= 240 &&
    durationMinutes === selectedPlan.durationMinutes;
  const selectedRoutine = routineOptions.find(
    (routine) => routine.id === selectedPlan.routineId,
  );
  const isRestDay = selectedRoutine?.isRestDay ?? false;
  const isTimerRunning = selectedPlan.endsAt !== null;
  const remainingSeconds = isRestDay || selectedPlan.routineId === null
    ? 0
    : selectedPlan.endsAt !== null
      ? Math.max(0, Math.ceil((selectedPlan.endsAt - currentTime) / 1000))
      : selectedPlan.completed
        ? 0
        : selectedPlan.pausedRemainingSeconds ?? selectedPlan.durationMinutes * 60;
  const timerStatus = isRestDay
    ? t('restDay')
    : selectedPlan.routineId === null
      ? t('timerNeedsRoutine')
      : isTimerRunning
        ? t('timerRunning')
        : selectedPlan.completed
          ? t('timerCompleted')
          : selectedPlan.pausedRemainingSeconds !== null
            ? t('timerPaused')
            : t('timerReady');
  const hasSelectedWorkout =
    loadState === 'ready' &&
    selectedPlan.routineId !== null &&
    !isRestDay;
  const canToggleTimer =
    hasSelectedWorkout &&
    (isTimerRunning ||
      (selectedPlan.pausedRemainingSeconds !== null && !selectedPlan.completed) ||
      isDurationValid);
  const heroTitle = selectedRoutine?.label ?? t('chooseRoutineForDay');
  const heroSubtitle = isRestDay
    ? selectedRoutine?.description || t('restDay')
    : selectedPlan.routineId === null
      ? t('chooseRoutine')
      : `${selectedPlan.durationMinutes} ${t('workoutsShort')}${selectedRoutine?.description ? ` · ${selectedRoutine.description}` : ''}`;

  const toggleTimer = () => {
    if (!canToggleTimer) return;

    const now = Date.now();
    setCurrentTime(now);
    if (selectedPlan.endsAt !== null) {
      const secondsLeft = Math.max(
        0,
        Math.ceil((selectedPlan.endsAt - now) / 1000),
      );
      updateSelectedPlan({
        endsAt: null,
        pausedRemainingSeconds: secondsLeft,
        completed: secondsLeft === 0,
      });
      return;
    }

    const secondsToRun =
      selectedPlan.completed
        ? selectedPlan.durationMinutes * 60
        : selectedPlan.pausedRemainingSeconds ?? selectedPlan.durationMinutes * 60;
    updateSelectedPlan({
      endsAt: now + secondsToRun * 1000,
      pausedRemainingSeconds: null,
      completed: false,
    });
  };

  const resetTimer = () => {
    setCurrentTime(Date.now());
    updateSelectedPlan({
      endsAt: null,
      pausedRemainingSeconds: null,
      completed: false,
    });
  };

  return (
    <>
      <Header />
      <Text style={styles.eyebrow}>{t('goodDay')}</Text>
      <Text style={styles.title}>{t('routinesTitle')}<Text style={styles.titleAccent}>.</Text></Text>
      <Text style={[styles.subtitle, styles.pageSubtitle]}>
        {t('routinesSubtitle')}
      </Text>

      {loadState === 'loading' ? (
        <View style={styles.planMessageCard}>
          <ActivityIndicator size="small" color={colors.purple} />
          <Text style={styles.planMessageText}>{t('workoutPlanLoading')}</Text>
        </View>
      ) : loadState === 'error' ? (
        <View style={styles.planMessageCard}>
          <Text style={styles.planMessageTitle}>{t('workoutPlanLoadError')}</Text>
        </View>
      ) : (
        <>
          <View style={styles.routineDayCard}>
            <Text style={styles.cardEyebrow}>{t('chooseWorkoutDay')}</Text>
            <View style={styles.routineDayRow}>
              {WEEKDAY_IDS.map((day) => {
                const isSelected = selectedDay === day;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={day}
                    onPress={() => setSelectedDay(day)}
                    style={[
                      styles.routineDayButton,
                      isSelected && styles.routineDayButtonSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.routineDayText,
                        isSelected && styles.routineDayTextSelected,
                      ]}
                    >
                      {dayLabels[day]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <ImageBackground
            source={{ uri: heroImage }}
            imageStyle={styles.heroImage}
            style={[styles.hero, styles.trainingHero]}
          >
            <View style={styles.heroShade} />
            <View style={styles.heroContent}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>{t('workoutForDay')}</Text>
              </View>
              <View>
                <Text style={styles.heroTitle}>{heroTitle}</Text>
                <Text style={styles.trainingMeta}>{heroSubtitle}</Text>
              </View>
            </View>
          </ImageBackground>

          <View style={styles.routineSectionCard}>
            <Text style={styles.sectionTitle}>{t('chooseRoutine')}</Text>
            <Text style={styles.routineSectionDescription}>
              {t('chooseRoutineForDay')}
            </Text>
            <View style={styles.routineOptions}>
              {routineOptions.map((routine) => {
                const isSelected = selectedPlan.routineId === routine.id;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={routine.id}
                    onPress={() => {
                      const durationMinutes = routine.isRestDay
                        ? selectedPlan.durationMinutes
                        : routine.defaultDurationMinutes;
                      setDurationDraft(String(durationMinutes));
                      updateSelectedPlan({
                        routineId: routine.id,
                        durationMinutes,
                        endsAt: null,
                        pausedRemainingSeconds: null,
                        completed: false,
                      });
                    }}
                    style={[
                      styles.routineOptionButton,
                      isSelected && styles.routineOptionButtonSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.routineOptionText,
                        isSelected && styles.routineOptionTextSelected,
                      ]}
                    >
                      {routine.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {routineOptions.length === 0 ? (
              <Text style={styles.routineSectionDescription}>{t('workoutCatalogEmpty')}</Text>
            ) : null}

            <View style={styles.routineDurationRow}>
              <Text style={styles.routineDurationLabel}>{t('routineDuration')}</Text>
              <View style={styles.routineDurationField}>
                <TextInput
                  accessibilityLabel={t('routineDuration')}
                  keyboardType="number-pad"
                  maxLength={3}
                  onBlur={() => {
                    if (!isDurationValid) {
                      setDurationDraft(String(selectedPlan.durationMinutes));
                    }
                  }}
                  onChangeText={handleDurationChange}
                  style={styles.routineDurationInput}
                  value={durationDraft}
                />
                <Text style={styles.routineDurationUnit}>{t('workoutsShort')}</Text>
              </View>
            </View>
            {!isDurationValid ? (
              <Text style={styles.routineValidationText}>{t('invalidDuration')}</Text>
            ) : null}
            {hasSaveError ? (
              <Text style={styles.routineValidationText}>{t('workoutPlanSaveError')}</Text>
            ) : null}

            <View style={styles.routineTimerCard}>
              <Text style={styles.cardEyebrow}>{t('remainingTime')}</Text>
              <Text
                style={styles.routineTimerValue}
              >
                {isRestDay || selectedPlan.routineId === null
                  ? '--:--'
                  : formatRoutineTime(remainingSeconds)}
              </Text>
              <Text style={styles.routineTimerStatus}>{timerStatus}</Text>
              <View style={styles.routineTimerActions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={!canToggleTimer}
                  onPress={toggleTimer}
                  style={[
                    styles.routineTimerButton,
                    styles.routineTimerButtonPrimary,
                    !canToggleTimer && styles.routineTimerButtonDisabled,
                  ]}
                >
                  <Ionicons
                    name={isTimerRunning ? 'pause' : 'play'}
                    size={17}
                    color={colors.background}
                  />
                  <Text style={styles.routineTimerButtonPrimaryText}>
                    {isTimerRunning
                      ? t('timerPause')
                      : selectedPlan.pausedRemainingSeconds !== null && !selectedPlan.completed
                        ? t('timerResume')
                        : t('timerStart')}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('timerReset')}
                  disabled={!hasSelectedWorkout}
                  onPress={resetTimer}
                  style={[
                    styles.routineTimerButton,
                    styles.routineTimerButtonSecondary,
                    !hasSelectedWorkout && styles.routineTimerButtonDisabled,
                  ]}
                >
                  <Ionicons name="refresh" size={17} color={colors.text} />
                  <Text style={styles.routineTimerButtonSecondaryText}>
                    {t('timerReset')}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </>
      )}
      <View style={styles.bottomSpacer} />
    </>
  );
}

function MemberAvatar({
  memberName,
  avatarUri,
  onPress,
}: {
  memberName: string;
  avatarUri: string | null;
  onPress?: () => void;
}) {
  const { colors, styles, t } = useAppTheme();
  const initial = memberName.trim().charAt(0).toUpperCase() || 'S';

  const avatarContent = (
    <View style={styles.avatarLarge}>
      {avatarUri ? (
        <Image source={{ uri: avatarUri }} style={styles.avatarLargeImage} />
      ) : (
        <Text style={styles.avatarText}>{initial}</Text>
      )}
    </View>
  );

  if (!onPress) return avatarContent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('changePhoto')}
      onPress={onPress}
      style={styles.avatarButton}
    >
      {avatarContent}
      <View style={styles.avatarEditBadge}>
        <Ionicons name="camera" size={13} color={colors.background} />
      </View>
    </Pressable>
  );
}

function formatRemainingMembershipDays(endsAt: string | null, language: Language) {
  if (!endsAt) return null;
  const endsMs = Date.parse(endsAt);
  if (!Number.isFinite(endsMs)) return null;
  const remainingMs = endsMs - Date.now();
  if (remainingMs <= 0) return null;
  const daysLeft = Math.max(1, Math.ceil(remainingMs / (1000 * 60 * 60 * 24)));
  if (language === 'es') {
    return daysLeft === 1 ? 'Queda 1 día' : `Quedan ${daysLeft} días`;
  }
  return daysLeft === 1 ? '1 day left' : `${daysLeft} days left`;
}

function ProfileScreen({
  memberName,
  memberEmail,
  memberPhone,
  memberBirthDate,
  memberAvatarUri,
  memberCoverUri,
  memberTags,
  membership,
  onUpdateAvatar,
  onUpdateCover,
  onOpenPreferences,
  onOpenEditProfile,
  onOpenSupport,
  onSignOut,
}: {
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  memberBirthDate: string;
  memberAvatarUri: string | null;
  memberCoverUri: string | null;
  memberTags: MemberTagItem[];
  membership: MemberMembership;
  onUpdateAvatar: (uri: string | null) => Promise<void>;
  onUpdateCover: (uri: string | null) => Promise<void>;
  onOpenPreferences: () => void;
  onOpenEditProfile: () => void;
  onOpenSupport: () => void;
  onSignOut: () => void;
}) {
  const { colors, styles, language, t } = useAppTheme();
  const remainingDaysText = membership.status === 'active'
    ? formatRemainingMembershipDays(membership.endsAt, language)
    : null;
  const membershipName = membership.status === 'active'
    ? membership.planName ?? t('membershipActiveStatus')
    : membership.status === 'inactive'
      ? t('membershipInactive')
      : membership.status === 'loading'
        ? t('membershipChecking')
        : t('membershipUnavailable');
  const openCoverPicker = () =>
    promptMemberImageUpdate({
      title: t('coverPhoto'),
      message: t('chooseCoverSource'),
      removeLabel: t('removeCover'),
      hasPhoto: Boolean(memberCoverUri),
      aspect: [16, 9],
      onSelectPhoto: (uri) => onUpdateCover(uri),
      onRemovePhoto: () => onUpdateCover(null),
      t,
    });
  return (
    <>
      <Header />
      <Text style={styles.eyebrow}>{t('yourAccount')}</Text>
      <Text style={styles.title}>{t('navProfile')}<Text style={styles.titleAccent}>.</Text></Text>
      <View style={styles.profileCard}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={memberCoverUri ? t('changeCover') : t('addCover')}
          onPress={openCoverPicker}
          style={styles.coverBanner}
        >
          {memberCoverUri ? (
            <Image
              source={{ uri: memberCoverUri }}
              resizeMode="cover"
              style={styles.coverBannerImage}
            />
          ) : (
            <View style={styles.coverBannerPlaceholder}>
              <Ionicons name="sparkles-outline" size={22} color={colors.purpleMuted} />
            </View>
          )}
          <View style={styles.coverEditPill}>
            <Ionicons name="camera-outline" size={13} color={colors.text} />
            <Text style={styles.coverEditPillText}>
              {memberCoverUri ? t('changeCover') : t('addCover')}
            </Text>
          </View>
        </Pressable>
        <View style={styles.profileCardBody}>
          <View style={styles.profileAvatarOverlap}>
            <MemberAvatar
              memberName={memberName}
              avatarUri={memberAvatarUri}
              onPress={() =>
                promptMemberImageUpdate({
                  title: t('profilePhoto'),
                  message: t('choosePhotoSource'),
                  removeLabel: t('removePhoto'),
                  hasPhoto: Boolean(memberAvatarUri),
                  aspect: [1, 1],
                  onSelectPhoto: (uri) => onUpdateAvatar(uri),
                  onRemovePhoto: () => onUpdateAvatar(null),
                  t,
                })
              }
            />
          </View>
          <Text style={styles.profileName}>{memberName}</Text>
          <Text style={styles.profileEmail}>{memberEmail}</Text>
          <Text style={styles.classCoach}>{t('memberSince')}</Text>
          {memberTags.length > 0 && (
            <View style={styles.memberTagsRow}>
              {memberTags.map((tag) => (
                <View key={tag.id} style={[styles.memberTagChip, { borderColor: tag.color }]}>
                  {tag.iconUrl ? (
                    <Image source={{ uri: tag.iconUrl }} style={styles.memberTagIcon} />
                  ) : (
                    <View style={[styles.memberTagDot, { backgroundColor: tag.color }]} />
                  )}
                  <Text style={styles.memberTagText}>{tag.name}</Text>
                </View>
              ))}
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              !memberPhone || !memberBirthDate
                ? t('completePersonalData')
                : t('updatePersonalData')
            }
            onPress={onOpenEditProfile}
            style={styles.profileDetailsGrid}
          >
            <View style={styles.profileDetailItem}>
              <Ionicons name="call-outline" size={14} color={colors.purpleMuted} />
              <Text style={styles.profileDetailLabel}>{t('profilePhoneLabel')}:</Text>
              <Text style={styles.profileDetailValue}>
                {memberPhone || t('notRegistered')}
              </Text>
            </View>
            <View style={styles.profileDetailItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.purpleMuted} />
              <Text style={styles.profileDetailLabel}>{t('profileBirthDateLabel')}:</Text>
              <Text style={styles.profileDetailValue}>
                {memberBirthDate ? formatBirthDateDisplay(memberBirthDate) : t('notRegistered')}
              </Text>
            </View>
            <View style={styles.profileDetailActionRow}>
              <Ionicons name="create-outline" size={14} color={colors.purple} />
              <Text style={styles.profileDetailActionText}>
                {!memberPhone || !memberBirthDate
                  ? t('completePersonalData')
                  : t('updatePersonalData')}
              </Text>
            </View>
          </Pressable>
          <View style={styles.profileDivider} />
          <View style={styles.profileMembership}>
            <View style={styles.membershipIcon}>
              <Ionicons name="sparkles" size={18} color={colors.greenAccent} />
            </View>
            <View style={styles.membershipInfo}>
              <Text style={styles.cardEyebrow}>
                {membership.status === 'active' ? t('activeMembership') : t('membership')}
              </Text>
              <Text style={styles.membershipName}>{membershipName}</Text>
            </View>
            {remainingDaysText && (
              <View style={styles.membershipDaysBadge}>
                <Text style={styles.membershipDaysText}>{remainingDaysText}</Text>
              </View>
            )}
            <Ionicons name="chevron-forward" size={17} color={colors.muted} />
          </View>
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
          onPress={() => void openSupportWhatsApp(t)}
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
  memberPhone,
  memberBirthDate,
  memberAvatarUri,
  memberCoverUri,
  onUpdateAvatar,
  onUpdateCover,
  onBack,
  onSave,
}: {
  memberName: string;
  memberEmail: string;
  memberPhone: string;
  memberBirthDate: string;
  memberAvatarUri: string | null;
  memberCoverUri: string | null;
  onUpdateAvatar: (uri: string | null) => Promise<void>;
  onUpdateCover: (uri: string | null) => Promise<void>;
  onBack: () => void;
  onSave: (name: string, email: string, phone: string, birthDate: string) => Promise<void>;
}) {
  const { colors, styles, t, notify } = useAppTheme();
  const [name, setName] = useState(memberName);
  const [email, setEmail] = useState(memberEmail);
  const [phone, setPhone] = useState(memberPhone);
  const [birthDate, setBirthDate] = useState(
    memberBirthDate ? formatBirthDateDisplay(memberBirthDate) : '',
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handlePhotoAction = () =>
    promptMemberImageUpdate({
      title: t('profilePhoto'),
      message: t('choosePhotoSource'),
      removeLabel: t('removePhoto'),
      hasPhoto: Boolean(memberAvatarUri),
      aspect: [1, 1],
      onSelectPhoto: (uri) => onUpdateAvatar(uri),
      onRemovePhoto: () => onUpdateAvatar(null),
      t,
    });

  const handleCoverAction = () =>
    promptMemberImageUpdate({
      title: t('coverPhoto'),
      message: t('chooseCoverSource'),
      removeLabel: t('removeCover'),
      hasPhoto: Boolean(memberCoverUri),
      aspect: [16, 9],
      onSelectPhoto: (uri) => onUpdateCover(uri),
      onRemovePhoto: () => onUpdateCover(null),
      t,
    });

  const save = async () => {
    if (isSaving) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhoneInput = phone.trim();
    const cleanBirthDateInput = birthDate.trim();
    if (!cleanName) {
      setError(t('nameRequired'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(t('invalidEmail'));
      return;
    }
    if (cleanPhoneInput && !isValidPhoneNumber(cleanPhoneInput)) {
      setError(t('invalidPhone'));
      return;
    }
    const parsedBirthDate = cleanBirthDateInput
      ? parseBirthDateToIso(cleanBirthDateInput)
      : '';
    if (cleanBirthDateInput && !parsedBirthDate) {
      setError(t('invalidBirthDate'));
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      await onSave(
        cleanName,
        cleanEmail,
        cleanPhoneInput ? normalizePhoneNumber(cleanPhoneInput) : '',
        parsedBirthDate ?? '',
      );
      notify(t('saved'), t('savedDescription'));
    } catch (saveError) {
      console.error('Unable to save the member profile.', saveError);
      setError(
        saveError instanceof Error && saveError.message === t('phoneAlreadyLinked')
          ? saveError.message
          : t('profileSaveFailed'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Header />
      <PageHeader title={t('editProfile')} onBack={onBack} />
      <View style={styles.profileEditCard}>
        <View style={styles.profileAvatarPickerRow}>
          <MemberAvatar
            memberName={name || memberName}
            avatarUri={memberAvatarUri}
            onPress={handlePhotoAction}
          />
          <View style={styles.profileAvatarActions}>
            <Text style={styles.authFieldLabel}>{t('profilePhoto').toUpperCase()}</Text>
            <View style={styles.profilePhotoButtonsRow}>
              <Pressable
                accessibilityRole="button"
                onPress={handlePhotoAction}
                style={styles.profilePhotoButton}
              >
                <Ionicons name="image-outline" size={15} color={colors.purple} />
                <Text style={styles.profilePhotoButtonText}>{t('changePhoto')}</Text>
              </Pressable>
              {memberAvatarUri && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void onUpdateAvatar(null)}
                  style={styles.profilePhotoRemoveButton}
                >
                  <Text style={styles.profilePhotoRemoveText}>{t('removePhoto')}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
        <View style={styles.profileCoverEditor}>
          <Text style={styles.authFieldLabel}>{t('coverPhoto').toUpperCase()}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={memberCoverUri ? t('changeCover') : t('addCover')}
            onPress={handleCoverAction}
            style={styles.profileCoverPreview}
          >
            {memberCoverUri ? (
              <Image
                source={{ uri: memberCoverUri }}
                resizeMode="cover"
                style={styles.coverBannerImage}
              />
            ) : (
              <View style={styles.coverBannerPlaceholder}>
                <Ionicons name="image-outline" size={22} color={colors.purpleMuted} />
              </View>
            )}
          </Pressable>
          <View style={styles.profilePhotoButtonsRow}>
            <Pressable
              accessibilityRole="button"
              onPress={handleCoverAction}
              style={styles.profilePhotoButton}
            >
              <Ionicons name="camera-outline" size={15} color={colors.purple} />
              <Text style={styles.profilePhotoButtonText}>
                {memberCoverUri ? t('changeCover') : t('addCover')}
              </Text>
            </Pressable>
            {memberCoverUri && (
              <Pressable
                accessibilityRole="button"
                onPress={() => void onUpdateCover(null)}
                style={styles.profilePhotoRemoveButton}
              >
                <Text style={styles.profilePhotoRemoveText}>{t('removeCover')}</Text>
              </Pressable>
            )}
          </View>
        </View>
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
        <AuthField
          label={t('phone')}
          placeholder={t('phonePlaceholder')}
          value={phone}
          onChangeText={(value) => {
            setPhone(value);
            setError('');
          }}
          icon="call-outline"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
        />
        <AuthField
          label={t('birthDate')}
          placeholder={t('birthDatePlaceholder')}
          value={birthDate}
          onChangeText={(value) => {
            setBirthDate(formatBirthDateInput(value));
            setError('');
          }}
          icon="calendar-outline"
          keyboardType="number-pad"
          maxLength={10}
        />
        {error ? (
          <Text accessibilityRole="alert" style={styles.authError}>{error}</Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSaving, busy: isSaving }}
          disabled={isSaving}
          onPress={save}
          style={[styles.authPrimaryButton, styles.saveProfileButton]}
        >
          <Text style={styles.authPrimaryText}>
            {isSaving ? t('savingProfile') : t('saveChanges')}
          </Text>
          {!isSaving && <Ionicons name="checkmark" size={18} color={colors.background} />}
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
  appNotificationToastWrap: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    zIndex: 50,
  },
  appNotificationToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: colors.purple,
    borderWidth: 2,
    borderColor: colors.greenAccent,
    shadowColor: colors.purple,
    shadowOpacity: 0.42,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  appNotificationBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.greenAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appNotificationCopy: {
    flex: 1,
  },
  appNotificationTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  appNotificationMessage: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    marginTop: 2,
  },
  couponModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 9, 18, 0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  couponModalCard: {
    borderRadius: 22,
    padding: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  couponModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  couponModalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  couponModalSubtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  couponActiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    marginBottom: 14,
  },
  couponActiveText: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  planOriginalPrice: {
    color: colors.muted,
    fontSize: 18,
    fontWeight: '600',
    textDecorationLine: 'line-through',
    marginRight: 4,
  },
  planDurationToggle: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planDurationToggleText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  planDurationMenu: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  planDurationOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planDurationOptionSelected: {
    backgroundColor: colors.purpleSurface,
    borderColor: colors.purpleBorder,
  },
  planDurationOptionText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  planDurationOptionTextSelected: {
    color: colors.purple,
    fontWeight: '700',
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
  authKeyboardView: {
    flex: 1,
  },
  authScroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 36,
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
  languageButton: {
    height: 36,
    paddingHorizontal: 9,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  languageButtonText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  whatsappSupportButton: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 9,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  whatsappSupportText: {
    color: colors.greenAccent,
    fontSize: 11,
    fontWeight: '600',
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
  heroActionGroup: {
    width: '100%',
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
  heroTitleMask: {
    ...StyleSheet.absoluteFill,
  },
  heroTitleMaskFrame: {
    width: '100%',
    position: 'relative',
  },
  heroTitleMaskContent: {
    width: '100%',
  },
  heroTitleMaskText: {
    color: '#FFFFFF',
    marginBottom: 0,
  },
  heroTitleMaskBase: {
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
  heroTitleMaskFill: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  heroTitleMaskImage: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '-14%',
    width: '128%',
  },
  heroTitleMaskTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(168, 230, 109, 0.16)',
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
  routineDayCard: {
    padding: 14,
    marginBottom: 13,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 11,
  },
  routineDayButton: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineDayButtonSelected: {
    backgroundColor: colors.greenAccent,
    borderColor: colors.greenAccent,
  },
  routineDayText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  routineDayTextSelected: {
    color: colors.background,
  },
  routineSectionCard: {
    padding: 16,
    marginBottom: 15,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineSectionDescription: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
    marginBottom: 14,
  },
  routineOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  routineOptionButton: {
    width: '48%',
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineOptionButtonSelected: {
    backgroundColor: colors.purpleSurface,
    borderColor: colors.greenAccent,
  },
  routineOptionText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  routineOptionTextSelected: {
    color: colors.greenAccent,
  },
  routineDurationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  routineDurationLabel: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  routineDurationField: {
    width: 105,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineDurationInput: {
    minWidth: 36,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 4,
  },
  routineDurationUnit: {
    color: colors.muted,
    fontSize: 11,
  },
  routineValidationText: {
    color: colors.danger,
    fontSize: 10,
    marginTop: 8,
  },
  routineTimerCard: {
    alignItems: 'center',
    padding: 16,
    marginTop: 18,
    borderRadius: 16,
    backgroundColor: colors.surfaceLight,
  },
  routineTimerValue: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 8,
  },
  routineTimerStatus: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  routineTimerActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 9,
    marginTop: 14,
  },
  routineTimerButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  routineTimerButtonPrimary: {
    backgroundColor: colors.greenAccent,
  },
  routineTimerButtonPrimaryText: {
    color: colors.background,
    fontSize: 11,
    fontWeight: '700',
  },
  routineTimerButtonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routineTimerButtonSecondaryText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  routineTimerButtonDisabled: {
    opacity: 0.45,
  },
  profileCard: {
    marginTop: 23,
    marginBottom: 15,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  coverBanner: {
    position: 'relative',
    width: '100%',
    height: 190,
    backgroundColor: colors.purpleSurface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  coverBannerImage: {
    width: '100%',
    height: '100%',
  },
  coverBannerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverEditPill: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    opacity: 0.92,
  },
  coverEditPillText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  profileCardBody: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  profileAvatarOverlap: {
    marginTop: -40,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  avatarButton: {
    position: 'relative',
  },
  avatarLarge: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarLargeImage: {
    width: '100%',
    height: '100%',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.greenAccent,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.greenAccent,
    fontSize: 34,
    fontWeight: '700',
  },
  profileName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '600',
    marginTop: 12,
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  memberTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
    marginTop: 10,
  },
  memberTagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
  },
  memberTagDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  memberTagIcon: {
    width: 15,
    height: 15,
    borderRadius: 4,
  },
  memberTagText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  profileDetailsGrid: {
    width: '100%',
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  profileDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileDetailLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  profileDetailValue: {
    flex: 1,
    textAlign: 'right',
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  profileDetailActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  profileDetailActionText: {
    color: colors.purple,
    fontSize: 12,
    fontWeight: '600',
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
    gap: 8,
  },
  membershipDaysBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  membershipDaysText: {
    color: colors.greenAccent,
    fontSize: 11,
    fontWeight: '700',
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
  profileAvatarPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  profileCoverEditor: {
    gap: 8,
    marginBottom: 18,
  },
  profileCoverPreview: {
    width: '100%',
    height: 96,
    borderRadius: 14,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    overflow: 'hidden',
  },
  profileAvatarActions: {
    flex: 1,
    gap: 8,
  },
  profilePhotoButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  profilePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  profilePhotoButtonText: {
    color: colors.purple,
    fontSize: 12,
    fontWeight: '600',
  },
  profilePhotoRemoveButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  profilePhotoRemoveText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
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
  missionVisionGrid: {
    gap: 11,
    marginBottom: 12,
  },
  missionVisionCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 9,
  },
  missionVisionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  missionVisionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.purpleSurface,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionVisionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  missionVisionText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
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

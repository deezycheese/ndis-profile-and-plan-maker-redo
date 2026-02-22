export interface Participant {
  name: string;
  age: number | '';
  ndisNumber?: string;
}

export type GoalStatus = 'in-progress' | 'achieved' | 'needs-support' | 'on-hold';

export interface Goal {
  id: string;
  description: string;
  category: 'Independence' | 'Social' | 'Health' | 'Work' | 'Education' | 'Other';
  status: GoalStatus;
  startDate: string;
  targetDate?: string;
  progress: number; // 0-100
  notes?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  receiptImage?: string; // base64
}

export interface ShiftNote {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  moodStart: 'happy' | 'neutral' | 'sad' | 'anxious' | 'angry';
  moodEnd: 'happy' | 'neutral' | 'sad' | 'anxious' | 'angry';
  activitiesCompleted: string[];
  goalsWorkedOn: string[]; // IDs of goals
  notes: string;
  expenses: Expense[];
  kilometers: number;
  createdAt: number;
  
  // New fields for detailed logs
  generatedReport?: string;
  images?: string[]; // base64 strings
}

export interface IncidentReport {
  id: string;
  date: string;
  time: string;
  location: string;
  description: string;
  immediateAction: string;
  witnesses?: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  reportedBy: string;
  createdAt: number;
}

export interface NDISBudget {
  coreBudget: number;
  capacityBuildingBudget: number;
  capitalBudget: number;
  startDate: string;
  endDate: string;
  remainingCore?: number;
  remainingCapacity?: number;
  remainingCapital?: number;
}

export interface ParticipantProfile extends Participant {
  id: string;
  hobbies: string[];
  boundaries: string[];
  disorders?: string[];
  personalityType?: string;
  avatar?: string; // base64 string
  
  // Enhanced Features
  goals: Goal[];
  shiftNotes: ShiftNote[];
  incidents: IncidentReport[];
  budget?: NDISBudget;
  
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
}

export interface SupportTime {
  startTime: string;
  endTime: string;
}

export type PlanMode = 'basic' | 'professional' | 'school';

export type FocusArea = 'independence' | 'social-skills' | 'motor-skills' | 'emotional-regulation' | 'confidence' | 'fitness' | 'general';

export interface NDISLineItem {
  code: string;
  name: string;
  priceLimit: number; // Hourly rate or unit price
  unit: 'Hour' | 'Each' | 'Day' | 'Km';
  category: 'Core' | 'Capacity Building' | 'Capital';
  description?: string;
}

export interface ActivitySlot {
  time: string;
  activity: string;
  notes: string;
  // Professional Mode Fields
  purpose?: string;
  supportStrategy?: string;
  materials?: string[];
  outcomeGoal?: string;
  
  // School Mode Fields
  nesaOutcome?: string;
  
  // NDIS Billing
  suggestedLineItem?: string; // Code
  estimatedCost?: number;

  // User Interaction
  userNotes?: string;
}

export interface Timetable {
  id: string;
  title: string;
  description: string;
  schedule: ActivitySlot[];
  theme: 'balanced' | 'calm' | 'active';
  // Professional Mode Fields
  focusAreas?: string[];
  energyLevel?: 'Low' | 'Balanced' | 'High';
  goals?: string[];
  riskManagement?: string[];
  totalEstimatedCost?: number;
  
  // School Mode Fields
  learningType?: string;
}

export interface GeneratedPlans {
  plans: Timetable[];
}

export interface User {
  id: string;
  email: string;
  password?: string; // In a real app, this would be hashed on server
  name: string;
  createdAt: number;
}

export enum AppState {
  LANDING = 'LANDING',
  DASHBOARD = 'DASHBOARD',
  PROFILE_EDITOR = 'PROFILE_EDITOR',
  PARTICIPANT_DETAIL = 'PARTICIPANT_DETAIL',
  INPUT = 'INPUT',
  LOADING = 'LOADING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR',
  // New States
  SHIFT_NOTE_EDITOR = 'SHIFT_NOTE_EDITOR',
  INCIDENT_REPORT = 'INCIDENT_REPORT',
  GOAL_MANAGER = 'GOAL_MANAGER'
}

export type NotificationType = 'success' | 'error' | 'info';

export type LearningStyle = 'Visual' | 'Auditory' | 'Kinaesthetic' | 'Project-Based' | 'Direct Instruction' | 'Mixed';

export type SchoolSubject = 'Maths' | 'English' | 'Science' | 'HSIE' | 'Creative Arts' | 'PDHPE' | 'Technology' | 'Languages';

export interface InputFormData {
  participant: Participant & { disorders?: string[], personalityType?: string };
  time: SupportTime;
  hobbies: string[];
  boundaries: string[];
  mode: PlanMode;
  focusArea: FocusArea;
  // School Mode Specifics
  learningStyle?: LearningStyle;
  subjects?: SchoolSubject[];
}

export interface NotificationState {
  message: string;
  type: NotificationType;
  isVisible: boolean;
}
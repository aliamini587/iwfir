// ============================================================================
// Core data models for the Smart Platform of the Wrestling Federation of the
// Islamic Republic of Iran (پلتفرم هوشمند فدراسیون کشتی جمهوری اسلامی ایران)
// simulator. All data here is mock/simulated. Shapes are designed so a real
// backend / CV pipeline can replace the simulation layer later without
// touching the UI contracts. See src/lib/sim/ and src/lib/mock/.
// ============================================================================

export type WrestlingStyle = "freestyle" | "greco";

export type AgeCategory =
  | "nonahalan" // نونهالان
  | "nojavanan" // نوجوانان
  | "javanan" // جوانان
  | "omid" // امید
  | "bozorgsalan"; // بزرگسالان

export type Role = "athlete" | "coach" | "doctor" | "federation";

export type Province =
  | "tehran"
  | "khorasan_razavi"
  | "kermanshah"
  | "mazandaran"
  | "gilan"
  | "isfahan"
  | "west_azerbaijan"
  | "fars"
  | "qom"
  | "alborz";

export interface WeightClass {
  style: WrestlingStyle;
  weightKg: number;
}

// Official senior weight classes (men only). Literal data, not free input.
export const FREESTYLE_WEIGHT_CLASSES: readonly number[] = [
  57, 61, 65, 70, 74, 79, 86, 92, 97, 125,
];
export const GRECO_WEIGHT_CLASSES: readonly number[] = [
  55, 60, 63, 67, 72, 77, 82, 87, 97, 130,
];

export interface AthleteProfile {
  id: string;
  name: string;
  role: "athlete";
  style: WrestlingStyle;
  weightClassKg: number;
  ageCategory: AgeCategory;
  age: number;
  heightCm: number;
  province: Province;
  club: string;
  coachId: string;
  avatarInitials: string;
  avatarTone: "emerald" | "cyan" | "amber" | "rose" | "violet";
  joinedAt: string; // ISO
  isNewcomer?: boolean; // drives empty-state persona
}

export interface StaffProfile {
  id: string;
  name: string;
  role: Exclude<Role, "athlete">;
  title: string;
  province?: Province; // set for coach / province head
  athleteIds?: string[]; // coach roster
  avatarInitials: string;
  avatarTone: "emerald" | "cyan" | "amber" | "rose" | "violet";
}

export type UserAccount = AthleteProfile | StaffProfile;

// ----------------------------------------------------------------------------
// Weight management
// ----------------------------------------------------------------------------
export interface WeightLogEntry {
  athleteId: string;
  date: string; // ISO date
  weightKg: number;
}

export interface WeightCutAssessment {
  athleteId: string;
  daysToWeighIn: number;
  currentWeightKg: number;
  targetWeightKg: number;
  gapKg: number;
  dailyRateKg: number; // required daily loss rate to hit target
  safeMinWeightKg: number;
  riskLevel: "safe" | "watch" | "danger";
  hydrationProtocol: string[];
}

// ----------------------------------------------------------------------------
// Wellness / training load
// ----------------------------------------------------------------------------
export interface WellnessEntry {
  athleteId: string;
  date: string; // ISO date
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  fatigue: 1 | 2 | 3 | 4 | 5;
  soreness: 1 | 2 | 3 | 4 | 5;
  stress: 1 | 2 | 3 | 4 | 5;
  mood: 1 | 2 | 3 | 4 | 5;
  readinessScore: number; // 0-100 derived
}

export type TrainingSessionType =
  | "technique"
  | "randori" // live wrestling / sparring
  | "conditioning"
  | "strength"
  | "recovery";

export interface TrainingSessionLog {
  id: string;
  athleteId: string;
  date: string; // ISO
  type: TrainingSessionType;
  durationMin: number;
  rpe: number; // 1-10 rate of perceived exertion
  load: number; // duration * rpe
  notes?: string;
}

export interface ACWRPoint {
  date: string; // ISO date
  acuteLoad: number; // 7-day rolling avg
  chronicLoad: number; // 28-day rolling avg
  ratio: number; // acute / chronic
  zone: "undertrained" | "optimal" | "caution" | "danger";
}

// ----------------------------------------------------------------------------
// Matches
// ----------------------------------------------------------------------------
export type WrestlerCorner = "red" | "blue";
export type MatchState = "standing" | "par_terre" | "passive" | "injury_time";

export type ScoreOrigin =
  | "takedown_1"
  | "takedown_2"
  | "exposure_2"
  | "grand_amplitude_4"
  | "grand_amplitude_5"
  | "reversal"
  | "step_out"
  | "passivity"
  | "caution";

export interface MatchEvent {
  id: string;
  matchId: string;
  timeSec: number; // seconds elapsed in the match
  period: 1 | 2;
  corner: WrestlerCorner;
  origin: ScoreOrigin;
  points: number;
  techniqueName?: string;
  state: MatchState;
  confidencePct: number; // simulated recognition confidence
}

export type MatchOutcome =
  | "decision"
  | "technical_superiority"
  | "fall"
  | "injury_default"
  | "disqualification";

export interface Match {
  id: string;
  athleteId: string;
  opponentName: string;
  opponentCorner: WrestlerCorner; // which corner the tracked athlete wrestled in
  competitionName: string;
  date: string; // ISO
  style: WrestlingStyle;
  weightClassKg: number;
  result: "win" | "loss";
  outcome: MatchOutcome;
  finalScoreFor: number;
  finalScoreAgainst: number;
  events: MatchEvent[];
  tags: string[]; // e.g. "دفاع خوب پا" for coach notes
}

// ----------------------------------------------------------------------------
// Injuries / health
// ----------------------------------------------------------------------------
export type RTPStage = 1 | 2 | 3 | 4 | 5; // return-to-play stage
export type InjurySeverity = "minor" | "moderate" | "severe";
export type BodyRegion =
  | "shoulder"
  | "knee"
  | "elbow"
  | "neck"
  | "lower_back"
  | "ankle"
  | "head"
  | "rib";

export interface Injury {
  id: string;
  athleteId: string;
  region: BodyRegion;
  severity: InjurySeverity;
  diagnosis: string;
  dateOccurred: string; // ISO
  status: "active" | "in_rtp" | "recovered";
  rtpStage?: RTPStage;
  rtpNotes?: string;
  headImpact?: boolean;
}

export interface SkinCheckEntry {
  athleteId: string;
  date: string; // ISO
  status: "clear" | "flagged";
  note?: string;
}

// ----------------------------------------------------------------------------
// Body composition (BIA)
// ----------------------------------------------------------------------------
export interface BodySegment {
  muscleMass: number; // kg
  waterLevel: number; // %
  fatPercentage: number; // %
  balanceStatus: "balanced" | "slight_imbalance" | "imbalance";
  aiNote: string;
}

export interface BodyComposition {
  athleteId: string;
  weightKg: number;
  bodyFatPercentage: number;
  skeletalMuscleMass: number;
  totalBodyWater: number;
  visceralFatIndicator: number;
  basalMetabolicRate: number;
  bodyCompositionScore: number;
  segmentalData: {
    leftArm: BodySegment;
    rightArm: BodySegment;
    trunk: BodySegment;
    leftLeg: BodySegment;
    rightLeg: BodySegment;
  };
  // Wrestling-specific: leg power/strength symmetry screening.
  symmetryScorePct: number; // 100 = perfectly symmetric
  symmetryFlag: "normal" | "watch" | "risk";
}

// ----------------------------------------------------------------------------
// Techniques
// ----------------------------------------------------------------------------
export type TechniqueCategory =
  | "takedown" // ورود پا
  | "throw" // پرتاب
  | "par_terre_offense" // پارتر تهاجمی
  | "par_terre_defense" // پارتر دفاعی
  | "escape" // فرار
  | "pin"; // فیکس/توشو

export interface TechniquePhase {
  order: number;
  title: string;
  description: string;
}

export interface Technique {
  id: string;
  name: string; // native wrestling term, e.g. "تک‌خم"
  style: WrestlingStyle | "both";
  category: TechniqueCategory;
  difficulty: "beginner" | "intermediate" | "advanced";
  videoSrc: string; // surrogate video path
  phases: TechniquePhase[];
  commonMistakes: string[];
  scoreBand: [number, number]; // baseline sim form-score band
}

export interface TechniqueExecution {
  repNumber: number;
  valid: boolean;
  formScore: number; // 0-100
  entryTimeMs: number;
  entryDepth: "shallow" | "good" | "deep";
  tempo: "fast" | "good" | "slow";
  feedback: string;
}

// A completed live drill session (SmartMirror-style technique practice).
export interface DrillSessionSummary {
  id: string;
  athleteId: string;
  techniqueId: string;
  techniqueName: string;
  date: string; // ISO
  durationSec: number;
  totalReps: number;
  validReps: number;
  averageFormScore: number;
  rpe?: number; // filled in on the post-session RPE slider
}

// ----------------------------------------------------------------------------
// Test batteries
// ----------------------------------------------------------------------------
export type TestId =
  | "grip_strength"
  | "vertical_jump"
  | "beep_test"
  | "sit_reach"
  | "bridge_hold"
  | "medicine_ball_throw";

export interface TestResult {
  testId: TestId;
  value: number;
  unit: string;
  zScore: number;
  percentile: number;
}

export interface TestBattery {
  id: string;
  athleteId: string;
  date: string; // ISO
  results: TestResult[];
}

// ----------------------------------------------------------------------------
// Federation / aggregate
// ----------------------------------------------------------------------------
export interface ProvinceAggregate {
  province: Province;
  athleteCount: number;
  dangerousWeightCutCount: number;
  avgReadiness: number;
  activeInjuryCount: number;
  talentCount: number; // athletes above p90 on national norms
}

// ----------------------------------------------------------------------------
// Assistant
// ----------------------------------------------------------------------------
export interface AssistantToolCall {
  name: string;
  argsSummary: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  toolCalls?: AssistantToolCall[];
  timestamp: string; // ISO
}

// ----------------------------------------------------------------------------
// Devices
// ----------------------------------------------------------------------------
export type DeviceType = "scale" | "bia" | "heart_rate" | "dynamometer" | "imu";
export type DeviceConnectionStatus = "idle" | "connecting" | "connected" | "error";

// ----------------------------------------------------------------------------
// Nutrition / meal tracking
// ----------------------------------------------------------------------------
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface MealLogEntry {
  id: string;
  athleteId: string;
  date: string; // ISO date
  mealType: MealType;
  foodName: string;
  portionG: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  confidencePct: number; // simulated recognition confidence
  photoPreviewUrl?: string; // base64 data URL for the uploaded photo thumbnail
}

export interface FoodRecognitionResult {
  foodName: string;
  portionG: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  confidencePct: number;
  previewUrl: string; // base64 thumbnail
}

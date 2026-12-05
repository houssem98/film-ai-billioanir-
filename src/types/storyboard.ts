export type ActNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type CameraShotType =
  | 'Extreme wide shot'
  | 'Wide establishing shot'
  | 'Medium shot'
  | 'Medium close-up'
  | 'Close-up'
  | 'Extreme close-up'
  | 'Over-the-shoulder shot'
  | 'Low-angle shot'
  | 'High-angle shot'
  | 'Aerial shot'
  | 'Underwater shot'
  | 'Macro detail shot';

export type AuditStatus = 'pending' | 'passed' | 'flagged';

export interface CharacterReference {
  id: string;
  code: 'REF 01' | 'REF 02' | 'REF 03' | 'REF 04';
  title: string;
  subject: 'Ali' | 'Goat' | 'Ali & Goat';
  imagePath: string;
  purpose: string;
  identityTraits: string[];
  locked: boolean;
}

export interface ActDefinition {
  act: ActNumber;
  roman: string;
  title: string;
  timeRange: string;
  sceneRange: string;
  weather: string;
  lighting: string;
  vessel: string;
  clothingState: string;
  paletteHex: [string, string, string];
  summary: string;
}

export interface StructuredPrompt {
  sceneIdentity: string;
  narrativeContext: string;
  characterReferences: string;
  environment: string;
  camera: string;
  lighting: string;
  emotion: string;
  visualStyle: string;
  negativeConstraints: string;
}

export interface ContinuityChecklist {
  aliIdentity: boolean;
  goatIdentity: boolean;
  clothingContinuity: boolean;
  animalAnatomy: boolean;
  vesselContinuity: boolean;
  weatherProgression: boolean;
  lightingProgression: boolean;
  cinematicQuality: boolean;
  narrativeClarity: boolean;
  i2vSuitability: boolean;
}

export interface StoryboardScene {
  sceneNumber: number;
  filename: string;
  act: ActNumber;
  title: string;
  timestamp: string;
  durationSec: number;
  characters: ('ALI_ID' | 'GOAT_ID')[];
  location: string;
  emotionalPurpose: string;
  cameraComposition: CameraShotType;
  lensSpec: string;
  lightingSummary: string;
  requiredRefs: ('REF 01' | 'REF 02' | 'REF 03' | 'REF 04')[];
  narrationCue: string;
  seedanceMotionNote: string;
  imagePath: string | null;
  previousImagePath?: string | null;
  isUpdated?: boolean;
  updateTag?: string;
  prompt: StructuredPrompt;
  auditStatus: AuditStatus;
  auditNotes: string;
  continuityChecks: ContinuityChecklist;
}

export interface VisionAuditResult {
  overallStatus: AuditStatus;
  summary: string;
  checks: {
    criterion: string;
    passed: boolean;
    observation: string;
  }[];
  remediationPromptNote?: string;
}

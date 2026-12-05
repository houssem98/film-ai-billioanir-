import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { ACT_DEFINITIONS, formatPromptForDreamina } from '../data/saltAndStatic';
import type { AuditStatus, StoryboardScene, VisionAuditResult } from '../types/storyboard';
import { SceneFallbackArt } from './SceneFallbackArt';

interface SceneInspectorModalProps {
  scene: StoryboardScene;
  totalScenes: number;
  onClose: () => void;
  onNavigateScene: (sceneNumber: number) => void;
  onUploadFrame: (sceneNumber: number, dataUrl: string) => void;
  onUpdateScenePrompt: (
    sceneNumber: number,
    updatedPrompt: StoryboardScene['prompt'],
    seedanceMotionNote: string
  ) => void;
  onUpdateAudit: (
    sceneNumber: number,
    status: AuditStatus,
    notes: string
  ) => void;
}

export const SceneInspectorModal: React.FC<SceneInspectorModalProps> = ({
  scene,
  totalScenes,
  onClose,
  onNavigateScene,
  onUploadFrame,
  onUpdateScenePrompt,
  onUpdateAudit,
}) => {
  const [copied, setCopied] = useState(false);
  const [directorNote, setDirectorNote] = useState('');
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [visionAudit, setVisionAudit] = useState<VisionAuditResult | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const actDef = ACT_DEFINITIONS.find((a) => a.act === scene.act) ?? ACT_DEFINITIONS[0];

  useEffect(() => {
    setImgFailed(false);
    setVisionAudit(null);
    setAuditError(null);
    setRefineError(null);
  }, [scene.sceneNumber, scene.imagePath]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && scene.sceneNumber > 1) {
        onNavigateScene(scene.sceneNumber - 1);
      }
      if (e.key === 'ArrowRight' && scene.sceneNumber < totalScenes) {
        onNavigateScene(scene.sceneNumber + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scene.sceneNumber, totalScenes, onClose, onNavigateScene]);

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(formatPromptForDreamina(scene));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadFrame(scene.sceneNumber, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRefinePrompt = async () => {
    if (!directorNote.trim()) {
      setRefineError('Enter a cinematography or continuity adjustment note first.');
      return;
    }
    setRefining(true);
    setRefineError(null);
    try {
      const res = await fetch('/api/refine-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene, directorNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to refine prompt.');
      }
      const { seedanceMotionNote, ...promptFields } = data.refined;
      onUpdateScenePrompt(scene.sceneNumber, promptFields, seedanceMotionNote);
      setDirectorNote('');
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Unable to refine prompt.');
    } finally {
      setRefining(false);
    }
  };

  const handleRunVisionAudit = async () => {
    if (!scene.imagePath) {
      setAuditError('Upload a rendered keyframe image first to run Vision Continuity Audit.');
      return;
    }
    setAuditing(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/audit-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene, imageSource: scene.imagePath }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Vision continuity audit failed.');
      }
      const result: VisionAuditResult = data.audit;
      setVisionAudit(result);
      onUpdateAudit(scene.sceneNumber, result.overallStatus, result.summary);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Unable to audit keyframe.');
    } finally {
      setAuditing(false);
    }
  };

  const promptSections: { code: string; label: string; value: string }[] = [
    { code: 'A', label: 'Scene Identity', value: scene.prompt.sceneIdentity },
    { code: 'B', label: 'Narrative Context', value: scene.prompt.narrativeContext },
    { code: 'C', label: 'Character References', value: scene.prompt.characterReferences },
    { code: 'D', label: 'Environment', value: scene.prompt.environment },
    { code: 'E', label: 'Camera', value: scene.prompt.camera },
    { code: 'F', label: 'Lighting', value: scene.prompt.lighting },
    { code: 'G', label: 'Emotion', value: scene.prompt.emotion },
    { code: 'H', label: 'Visual Style', value: scene.prompt.visualStyle },
    { code: 'I', label: 'Negative Constraints', value: scene.prompt.negativeConstraints },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Scene ${scene.sceneNumber} Inspector`}
    >
      <div className="w-full max-w-6xl max-h-[92vh] rounded-xl border border-white/15 bg-[#0D1218] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#11171E]">
          <div className="min-w-0">
            <p className="text-xs font-mono-tabular text-[#D99B38] truncate">
              {scene.filename} · {scene.timestamp} · {actDef.roman}: {actDef.title}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#F4F6F8] truncate">
              {scene.sceneNumber < 10 ? `0${scene.sceneNumber}` : scene.sceneNumber}. {scene.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={scene.sceneNumber <= 1}
              onClick={() => onNavigateScene(scene.sceneNumber - 1)}
              className="p-2 rounded-lg border border-white/15 hover:border-white/30 disabled:opacity-35 text-[#E8ECEF] cursor-pointer"
              aria-label="Previous scene"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-tabular text-[#9AA6B2] px-1">
              {scene.sceneNumber} / {totalScenes}
            </span>
            <button
              type="button"
              disabled={scene.sceneNumber >= totalScenes}
              onClick={() => onNavigateScene(scene.sceneNumber + 1)}
              className="p-2 rounded-lg border border-white/15 hover:border-white/30 disabled:opacity-35 text-[#E8ECEF] cursor-pointer"
              aria-label="Next scene"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-white/15 hover:border-white/30 text-[#E8ECEF] ml-2 cursor-pointer"
              aria-label="Close scene inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: 16:9 Frame + Upload + Continuity Audit */}
          <div className="lg:col-span-6 space-y-6">
            {scene.imagePath && !imgFailed ? (
              scene.previousImagePath ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono-tabular text-[#8E9BA8]">
                      Previous Frame (Archived)
                    </p>
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-white/15 bg-[#070A0D]">
                      <img
                        src={scene.previousImagePath}
                        alt={`${scene.title} — Previous`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono-tabular text-[#D99B38]">
                      New Frame (Active · P14v2_F01)
                    </p>
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-[#D99B38]/60 bg-[#070A0D]">
                      <img
                        src={scene.imagePath}
                        alt={`${scene.title} — New`}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-video rounded-lg overflow-hidden border border-white/15 bg-[#070A0D]">
                  <img
                    src={scene.imagePath}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                </div>
              )
            ) : (
              <div className="relative aspect-video rounded-lg overflow-hidden border border-white/15 bg-[#070A0D]">
                <SceneFallbackArt scene={scene} actDef={actDef} />
              </div>
            )}

            {/* Frame Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D99B38] hover:bg-[#E4AA4A] text-[#0A0E12] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{scene.imagePath ? 'Replace Keyframe' : 'Upload Rendered Keyframe'}</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
              </label>

              {scene.imagePath && (
                <a
                  href={scene.imagePath}
                  download={scene.filename}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 hover:border-white/30 bg-[#11171E] text-xs font-medium text-[#E8ECEF] whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save Image</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleRunVisionAudit}
                disabled={auditing || !scene.imagePath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 hover:border-white/30 disabled:opacity-40 bg-[#11171E] text-xs font-medium text-[#E8ECEF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {auditing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4FD1C5]" />
                )}
                <span>{auditing ? 'Auditing Frame...' : 'Run Vision Audit'}</span>
              </button>
            </div>

            {/* Scene Metadata Summary */}
            <div className="rounded-lg border border-white/10 bg-[#11171E] p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-[#8E9BA8]">Characters</span>
                <span className="font-mono-tabular text-[#E8ECEF]">{scene.characters.join(' · ')}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#8E9BA8]">Required Refs</span>
                <span className="font-mono-tabular text-[#D99B38]">{scene.requiredRefs.join(', ')}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#8E9BA8]">Location</span>
                <span className="text-[#E8ECEF] text-right">{scene.location}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#8E9BA8]">Sound / Narration</span>
                <span className="text-[#C4CDD5] text-right">{scene.narrationCue}</span>
              </div>
              <div className="pt-2 border-t border-white/10">
                <span className="text-[#8E9BA8] block mb-1">Seedance 2.5 Motion Directive</span>
                <p className="text-[#E8ECEF] leading-relaxed">{scene.seedanceMotionNote}</p>
              </div>
            </div>

            {/* Vision Audit Results */}
            {auditError && <p className="text-xs text-rose-400">{auditError}</p>}
            {visionAudit && (
              <div className="rounded-lg border border-white/10 bg-[#11171E] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#F4F6F8]">Stage 7 Vision Continuity Report</p>
                  <span
                    className={`text-xs font-mono-tabular font-medium ${
                      visionAudit.overallStatus === 'passed' ? 'text-[#4FD1C5]' : 'text-amber-400'
                    }`}
                  >
                    {visionAudit.overallStatus === 'passed' ? 'Passed' : 'Flagged for Review'}
                  </span>
                </div>
                <p className="text-xs text-[#C4CDD5] leading-relaxed">{visionAudit.summary}</p>
                <div className="space-y-1.5 pt-2 border-t border-white/10">
                  {visionAudit.checks.map((chk, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                      <span className="text-[#A8B3BE]">{chk.criterion}</span>
                      <span className={chk.passed ? 'text-[#4FD1C5] shrink-0' : 'text-rose-400 shrink-0'}>
                        {chk.passed ? 'Pass' : 'Flag'}
                      </span>
                    </div>
                  ))}
                </div>
                {visionAudit.remediationPromptNote && (
                  <p className="text-xs text-[#D99B38] pt-2 border-t border-white/10">
                    Note: {visionAudit.remediationPromptNote}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Full A-I Structured Prompt & Director Refiner */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-[#F4F6F8]">
                Dreamina 9-Part Production Prompt
              </h3>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B2530] hover:bg-[#24313F] border border-white/15 text-xs font-medium text-[#F4F6F8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#4FD1C5]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Prompt' : 'Copy Full Prompt'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {promptSections.map((sec) => (
                <div
                  key={sec.code}
                  className="rounded-lg border border-white/10 bg-[#11171E] p-3.5 space-y-1"
                >
                  <p className="text-xs font-mono-tabular text-[#D99B38]">
                    {sec.code}. {sec.label}
                  </p>
                  <p className="text-xs text-[#D3DCE3] leading-relaxed">{sec.value}</p>
                </div>
              ))}
            </div>

            {/* AI Prompt Refiner */}
            <div className="rounded-lg border border-white/10 bg-[#11171E] p-4 space-y-3">
              <p className="text-xs font-medium text-[#F4F6F8]">
                Refine Prompt with Director Continuity Assistant
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={directorNote}
                  onChange={(e) => setDirectorNote(e.target.value)}
                  placeholder="e.g. Emphasize wet curls, 85mm shallow focus, heavier ocean spray..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#0A0E12] px-3 py-2 text-xs text-[#E8ECEF] placeholder:text-[#667380] focus:outline-none focus:border-[#D99B38]"
                />
                <button
                  type="button"
                  onClick={handleRefinePrompt}
                  disabled={refining}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D99B38] hover:bg-[#E4AA4A] disabled:opacity-50 text-[#0A0E12] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {refining ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{refining ? 'Refining...' : 'Refine Prompt'}</span>
                </button>
              </div>
              {refineError && <p className="text-xs text-rose-400">{refineError}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

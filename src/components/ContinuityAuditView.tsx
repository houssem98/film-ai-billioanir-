import React, { useMemo, useState } from 'react';
import { Check, Flag, Loader2, ShieldCheck, Upload } from 'lucide-react';
import { ACT_DEFINITIONS } from '../data/saltAndStatic';
import type { AuditStatus, ContinuityChecklist, StoryboardScene } from '../types/storyboard';
import { SceneFallbackArt } from './SceneFallbackArt';

interface ContinuityAuditViewProps {
  scenes: StoryboardScene[];
  onSelectScene: (sceneNumber: number) => void;
  onUploadFrame: (sceneNumber: number, dataUrl: string) => void;
  onUpdateAudit: (sceneNumber: number, status: AuditStatus, notes: string) => void;
  onToggleCheck: (sceneNumber: number, key: keyof ContinuityChecklist) => void;
}

const CRITERIA_LABELS: { key: keyof ContinuityChecklist; label: string }[] = [
  { key: 'aliIdentity', label: 'Ali Identity' },
  { key: 'goatIdentity', label: 'Goat Left-Ear Patch' },
  { key: 'clothingContinuity', label: 'Wardrobe Lock' },
  { key: 'animalAnatomy', label: 'Animal Anatomy' },
  { key: 'vesselContinuity', label: 'Boat / Ship Lock' },
  { key: 'weatherProgression', label: 'Weather Arc' },
  { key: 'lightingProgression', label: 'Lighting Arc' },
  { key: 'cinematicQuality', label: '35mm Realism' },
  { key: 'narrativeClarity', label: 'Narrative Clarity' },
  { key: 'i2vSuitability', label: 'I2V Ready' },
];

export const ContinuityAuditView: React.FC<ContinuityAuditViewProps> = ({
  scenes,
  onSelectScene,
  onUploadFrame,
  onUpdateAudit,
  onToggleCheck,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | AuditStatus>('all');
  const [auditingScene, setAuditingScene] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const counts = useMemo(() => {
    return {
      passed: scenes.filter((s) => s.auditStatus === 'passed').length,
      pending: scenes.filter((s) => s.auditStatus === 'pending').length,
      flagged: scenes.filter((s) => s.auditStatus === 'flagged').length,
      rendered: scenes.filter((s) => Boolean(s.imagePath)).length,
    };
  }, [scenes]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return scenes;
    return scenes.filter((s) => s.auditStatus === statusFilter);
  }, [scenes, statusFilter]);

  const handleVisionAudit = async (scene: StoryboardScene) => {
    if (!scene.imagePath) return;
    setAuditingScene(scene.sceneNumber);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/audit-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene, imageSource: scene.imagePath }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Vision audit failed.');
      }
      onUpdateAudit(scene.sceneNumber, data.audit.overallStatus, data.audit.summary);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to audit frame.');
    } finally {
      setAuditingScene(null);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, sceneNumber: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFailedImages((prev) => ({ ...prev, [sceneNumber]: false }));
        onUploadFrame(sceneNumber, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-mono-tabular text-[#D99B38]">
          Stage 7 · 10-Point Continuity Verification
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#F4F6F8] text-balance">
          Visual Continuity Audit Matrix
        </h1>
        <p className="text-sm text-[#A8B3BE] leading-relaxed">
          Review every scene against the 10 feature-film continuity criteria. Rendered or uploaded keyframes can be audited directly via Gemini Vision to catch identity drift before Dreamina Seedance 2.5 animation.
        </p>
      </header>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 border border-white/10 rounded-xl bg-[#11171E] overflow-hidden">
        <div className="p-5 border-b md:border-b-0 border-r border-white/10">
          <p className="text-xs text-[#8E9BA8]">Rendered Keyframes</p>
          <p className="text-2xl font-mono-tabular font-semibold text-[#F4F6F8] mt-1">
            {counts.rendered} / {scenes.length}
          </p>
        </div>
        <div className="p-5 border-b md:border-b-0 md:border-r border-white/10">
          <p className="text-xs text-[#8E9BA8]">Passed Audit</p>
          <p className="text-2xl font-mono-tabular font-semibold text-[#4FD1C5] mt-1">
            {counts.passed}
          </p>
        </div>
        <div className="p-5 border-r border-white/10">
          <p className="text-xs text-[#8E9BA8]">Awaiting Render / Audit</p>
          <p className="text-2xl font-mono-tabular font-semibold text-[#E8ECEF] mt-1">
            {counts.pending}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#8E9BA8]">Flagged for Regeneration</p>
          <p className="text-2xl font-mono-tabular font-semibold text-rose-400 mt-1">
            {counts.flagged}
          </p>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#11171E] border border-white/10 rounded-lg">
          {(
            [
              { id: 'all', label: `All (${scenes.length})` },
              { id: 'passed', label: `Passed (${counts.passed})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'flagged', label: `Flagged (${counts.flagged})` },
            ] as { id: 'all' | AuditStatus; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === f.id
                  ? 'bg-[#D99B38] text-[#0A0E12]'
                  : 'text-[#9AA6B2] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
      </div>

      {/* Dense Continuity Table */}
      <div className="rounded-xl border border-white/10 bg-[#11171E] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[960px]">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono-tabular text-[#8E9BA8]">
              <th className="py-3.5 px-4">Scene</th>
              <th className="py-3.5 px-3">Frame</th>
              {CRITERIA_LABELS.map((c) => (
                <th key={c.key} className="py-3.5 px-2 text-center">
                  {c.label}
                </th>
              ))}
              <th className="py-3.5 px-4 text-right">Status &amp; Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-xs">
            {filtered.map((scene) => {
              const numLabel = scene.sceneNumber < 10 ? `0${scene.sceneNumber}` : `${scene.sceneNumber}`;
              const actDef = ACT_DEFINITIONS.find((a) => a.act === scene.act) ?? ACT_DEFINITIONS[0];
              return (
                <tr key={scene.sceneNumber} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onSelectScene(scene.sceneNumber)}
                      className="text-left hover:text-[#D99B38] transition-colors cursor-pointer"
                    >
                      <span className="font-mono-tabular text-[#D99B38] mr-2">
                        {numLabel}
                      </span>
                      <span className="font-medium text-[#F4F6F8]">{scene.title}</span>
                      <span className="block text-[11px] text-[#8E9BA8] mt-0.5">
                        Act {scene.act} · {scene.timestamp} · {scene.cameraComposition}
                      </span>
                    </button>
                  </td>
                  <td className="py-3 px-3">
                    {scene.imagePath && !failedImages[scene.sceneNumber] ? (
                      scene.previousImagePath ? (
                        <div className="flex items-center gap-1">
                          <img
                            src={scene.previousImagePath}
                            alt={`${scene.filename} old`}
                            title="Previous"
                            referrerPolicy="no-referrer"
                            className="w-12 h-7 object-cover rounded border border-white/15 opacity-80"
                          />
                          <img
                            src={scene.imagePath}
                            alt={scene.filename}
                            title="New (P14v2_F01)"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [scene.sceneNumber]: true }))
                            }
                            className="w-12 h-7 object-cover rounded border border-[#D99B38]/60"
                          />
                        </div>
                      ) : (
                        <img
                          src={scene.imagePath}
                          alt={scene.filename}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [scene.sceneNumber]: true }))
                          }
                          className="w-16 h-9 object-cover rounded border border-white/15"
                        />
                      )
                    ) : (
                      <div
                        title="Awaiting photorealistic render · Schematic active"
                        className="w-16 h-9 rounded border border-white/15 overflow-hidden"
                      >
                        <SceneFallbackArt scene={scene} actDef={actDef} compact hideTextOverlay />
                      </div>
                    )}
                  </td>
                  {CRITERIA_LABELS.map((c) => {
                    const checked = scene.continuityChecks[c.key];
                    return (
                      <td key={c.key} className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleCheck(scene.sceneNumber, c.key)}
                          aria-label={`Toggle ${c.label} for Scene ${numLabel}`}
                          className={`w-6 h-6 rounded inline-flex items-center justify-center border transition-colors cursor-pointer ${
                            checked
                              ? 'border-[#4FD1C5]/40 bg-[#4FD1C5]/10 text-[#4FD1C5]'
                              : 'border-rose-400/40 bg-rose-400/10 text-rose-400'
                          }`}
                        >
                          {checked ? <Check className="w-3.5 h-3.5" /> : <Flag className="w-3 h-3" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <label
                        title="Upload rendered PNG/JPG for this scene"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/15 hover:border-white/30 text-[11px] text-[#C4CDD5] hover:text-white whitespace-nowrap cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Attach</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUpload(e, scene.sceneNumber)}
                          className="sr-only"
                        />
                      </label>
                      {scene.imagePath && (
                        <button
                          type="button"
                          onClick={() => handleVisionAudit(scene)}
                          disabled={auditingScene === scene.sceneNumber}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/15 hover:border-white/30 text-[11px] text-[#E8ECEF] whitespace-nowrap cursor-pointer"
                        >
                          {auditingScene === scene.sceneNumber ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-3 h-3 text-[#4FD1C5]" />
                          )}
                          <span>Vision Audit</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateAudit(
                            scene.sceneNumber,
                            scene.auditStatus === 'flagged' ? 'passed' : 'flagged',
                            scene.auditStatus === 'flagged'
                              ? 'Manually verified after continuity inspection.'
                              : 'Flagged for regeneration in Stage 7 continuity review.'
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium border whitespace-nowrap cursor-pointer ${
                          scene.auditStatus === 'passed'
                            ? 'border-[#4FD1C5]/30 text-[#4FD1C5]'
                            : scene.auditStatus === 'flagged'
                            ? 'border-rose-400/40 text-rose-400'
                            : 'border-white/15 text-[#9AA6B2] hover:text-white'
                        }`}
                      >
                        {scene.auditStatus === 'passed'
                          ? 'Passed'
                          : scene.auditStatus === 'flagged'
                          ? 'Flagged'
                          : 'Mark Pass'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

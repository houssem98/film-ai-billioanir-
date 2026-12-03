import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { ACT_DEFINITIONS } from '../data/saltAndStatic';
import type { StoryboardScene } from '../types/storyboard';
import { SceneFallbackArt } from './SceneFallbackArt';

interface AnimaticPlayerModalProps {
  scenes: StoryboardScene[];
  initialSceneNumber?: number;
  onClose: () => void;
  onInspectScene: (sceneNumber: number) => void;
}

export const AnimaticPlayerModal: React.FC<AnimaticPlayerModalProps> = ({
  scenes,
  initialSceneNumber = 1,
  onClose,
  onInspectScene,
}) => {
  const [currentIdx, setCurrentIdx] = useState(() =>
    Math.max(
      0,
      scenes.findIndex((s) => s.sceneNumber === initialSceneNumber)
    )
  );
  const [playing, setPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [showMotionCue, setShowMotionCue] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const scene = scenes[currentIdx] ?? scenes[0];
  const actDef = ACT_DEFINITIONS.find((a) => a.act === scene.act) ?? ACT_DEFINITIONS[0];

  useEffect(() => {
    setImgFailed(false);
  }, [scene.sceneNumber, scene.imagePath]);

  useEffect(() => {
    if (!playing) return;
    const ms = Math.round((scene.durationSec * 1000) / (speedMultiplier === 2 ? 4 : 2.5));
    const timer = window.setTimeout(() => {
      setCurrentIdx((prev) => (prev + 1) % scenes.length);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [playing, currentIdx, scene.durationSec, speedMultiplier, scenes.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'ArrowRight') {
        setCurrentIdx((p) => (p + 1) % scenes.length);
      }
      if (e.key === 'ArrowLeft') {
        setCurrentIdx((p) => (p - 1 + scenes.length) % scenes.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, scenes.length]);

  const numLabel = scene.sceneNumber < 10 ? `0${scene.sceneNumber}` : `${scene.sceneNumber}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Salt & Static Widescreen Animatic Reel"
    >
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono-tabular text-[#D99B38]">
            {actDef.roman}: {actDef.title} · Scene {numLabel} / {scenes.length} · {scene.timestamp}
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F4F6F8] truncate">
            {scene.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onInspectScene(scene.sceneNumber);
            }}
            className="px-3 py-1.5 rounded-lg border border-white/15 hover:border-white/30 text-xs text-[#E8ECEF] cursor-pointer whitespace-nowrap"
          >
            Inspect Prompt
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg border border-white/15 hover:border-white/30 text-[#E8ECEF] cursor-pointer"
            aria-label="Close animatic player"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 16:9 Widescreen Frame */}
      <div className="max-w-5xl w-full mx-auto my-auto">
        <div className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-[#070A0D]">
          {scene.imagePath && !imgFailed ? (
            <img
              key={scene.sceneNumber}
              src={scene.imagePath}
              alt={scene.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <SceneFallbackArt scene={scene} actDef={actDef} hideTextOverlay />
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs text-[#D99B38] font-mono-tabular">
                  {scene.narrationCue}
                </p>
                {showMotionCue && (
                  <p className="text-xs text-[#E8ECEF]/90">
                    I2V Motion: {scene.seedanceMotionNote}
                  </p>
                )}
              </div>
              <span className="text-[11px] font-mono-tabular text-[#C4CDD5] whitespace-nowrap">
                {scene.cameraComposition} · {scene.lensSpec}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Timeline & Controls */}
      <div className="max-w-6xl w-full mx-auto space-y-3">
        {/* Scene Scrubber Strip */}
        <div className="flex items-center gap-1">
          {scenes.map((s, idx) => (
            <button
              key={s.sceneNumber}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              title={`Scene ${s.sceneNumber}: ${s.title}`}
              className={`flex-1 h-2 rounded-sm transition-colors cursor-pointer ${
                idx === currentIdx
                  ? 'bg-[#D99B38]'
                  : s.imagePath
                  ? 'bg-[#4FD1C5]/60 hover:bg-[#4FD1C5]'
                  : 'bg-white/15 hover:bg-white/30'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentIdx((p) => (p - 1 + scenes.length) % scenes.length)}
              className="p-2 rounded-lg border border-white/15 hover:border-white/30 text-[#E8ECEF] cursor-pointer"
              aria-label="Previous scene"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D99B38] text-[#0A0E12] font-semibold cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? 'Pause Reel' : 'Play Reel'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentIdx((p) => (p + 1) % scenes.length)}
              className="p-2 rounded-lg border border-white/15 hover:border-white/30 text-[#E8ECEF] cursor-pointer"
              aria-label="Next scene"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowMotionCue((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-white/15 text-[#C4CDD5] hover:text-white cursor-pointer"
            >
              {showMotionCue ? 'Hide I2V Cues' : 'Show I2V Cues'}
            </button>
            <button
              type="button"
              onClick={() => setSpeedMultiplier((s) => (s === 1 ? 2 : 1))}
              className="px-3 py-1.5 rounded-lg border border-white/15 font-mono-tabular text-[#C4CDD5] hover:text-white cursor-pointer"
            >
              Pace: {speedMultiplier}x
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

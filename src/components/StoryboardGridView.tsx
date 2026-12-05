import React, { useMemo, useState } from 'react';
import { Check, Copy, Play, Search, Upload } from 'lucide-react';
import { ACT_DEFINITIONS, formatPromptForDreamina } from '../data/saltAndStatic';
import type { ActNumber, CameraShotType, StoryboardScene } from '../types/storyboard';
import { SceneFallbackArt } from './SceneFallbackArt';

interface StoryboardGridViewProps {
  scenes: StoryboardScene[];
  onSelectScene: (sceneNumber: number) => void;
  onUploadFrame: (sceneNumber: number, dataUrl: string) => void;
  onOpenAnimatic: () => void;
}

type StageFilter = 'all' | 'stage3' | 'stage4' | 'stage5' | 'stage6';

export const StoryboardGridView: React.FC<StoryboardGridViewProps> = ({
  scenes,
  onSelectScene,
  onUploadFrame,
  onOpenAnimatic,
}) => {
  const [actFilter, setActFilter] = useState<'all' | ActNumber>('all');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [shotFilter, setShotFilter] = useState<'all' | CameraShotType>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const shotTypes = useMemo(() => {
    const set = new Set<CameraShotType>();
    scenes.forEach((s) => set.add(s.cameraComposition));
    return Array.from(set);
  }, [scenes]);

  const filteredScenes = useMemo(() => {
    return scenes.filter((scene) => {
      if (actFilter !== 'all' && scene.act !== actFilter) return false;
      if (stageFilter === 'stage3' && (scene.sceneNumber < 1 || scene.sceneNumber > 10)) return false;
      if (stageFilter === 'stage4' && (scene.sceneNumber < 11 || scene.sceneNumber > 20)) return false;
      if (stageFilter === 'stage5' && (scene.sceneNumber < 21 || scene.sceneNumber > 30)) return false;
      if (stageFilter === 'stage6' && scene.sceneNumber < 31) return false;
      if (shotFilter !== 'all' && scene.cameraComposition !== shotFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${scene.title} ${scene.filename} ${scene.location} ${scene.prompt.narrativeContext}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scenes, actFilter, stageFilter, shotFilter, query]);

  const handleCopy = async (e: React.MouseEvent, scene: StoryboardScene) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(formatPromptForDreamina(scene));
    setCopiedId(scene.sceneNumber);
    setTimeout(() => setCopiedId(null), 1600);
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
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono-tabular text-[#D99B38]">
            Stages 3–6 · {scenes.length} Individual 16:9 Keyframes
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#F4F6F8] text-balance">
            {scenes.length}-Frame Storyboard &amp; Prompt Studio
          </h1>
          <p className="text-sm text-[#A8B3BE]">
            Select any frame to inspect its 9-part Dreamina Seedance 2.5 prompt, adjust cinematography notes, or attach rendered keyframe stills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <span className="text-xs font-mono-tabular text-[#8E9BA8]">
            Showing {filteredScenes.length} of {scenes.length} frames
          </span>
          <button
            type="button"
            onClick={onOpenAnimatic}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D99B38] hover:bg-[#E4AA4A] text-[#0A0E12] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Play Animatic Reel</span>
          </button>
        </div>
      </header>

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-white/10 bg-[#11171E] p-4 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Act Segmented Buttons */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0A0E12] rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setActFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                actFilter === 'all'
                  ? 'bg-[#D99B38] text-[#0A0E12]'
                  : 'text-[#9AA6B2] hover:text-white'
              }`}
            >
              All Acts
            </button>
            {ACT_DEFINITIONS.map((a) => (
              <button
                key={a.act}
                type="button"
                onClick={() => setActFilter(a.act)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  actFilter === a.act
                    ? 'bg-[#D99B38] text-[#0A0E12]'
                    : 'text-[#9AA6B2] hover:text-white'
                }`}
              >
                {a.roman}
              </button>
            ))}
          </div>

          {/* Search & Shot Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8E9BA8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search scenes, locations, cues..."
                className="w-full sm:w-64 rounded-lg border border-white/10 bg-[#0A0E12] pl-9 pr-3 py-2 text-xs text-[#E8ECEF] placeholder:text-[#667380] focus:outline-none focus:border-[#D99B38]"
              />
            </div>

            <select
              value={shotFilter}
              onChange={(e) => setShotFilter(e.target.value as 'all' | CameraShotType)}
              aria-label="Filter by camera composition"
              className="rounded-lg border border-white/10 bg-[#0A0E12] px-3 py-2 text-xs text-[#E8ECEF] focus:outline-none focus:border-[#D99B38]"
            >
              <option value="all">All Camera Angles</option>
              {shotTypes.map((shot) => (
                <option key={shot} value={shot}>
                  {shot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Production Stage Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10 text-xs">
          <span className="text-[#8E9BA8] mr-2">Production Batch:</span>
          {(
            [
              { id: 'all', label: `All ${scenes.length} Frames` },
              { id: 'stage3', label: 'Stage 3 · Scenes 01–10' },
              { id: 'stage4', label: 'Stage 4 · Scenes 11–20' },
              { id: 'stage5', label: 'Stage 5 · Scenes 21–30' },
              { id: 'stage6', label: `Stage 6 · Scenes 31–${scenes.length}` },
            ] as { id: StageFilter; label: string }[]
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`px-3 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                stageFilter === st.id
                  ? 'border-[#D99B38] text-[#D99B38] bg-[#D99B38]/10'
                  : 'border-white/10 text-[#9AA6B2] hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* 16:9 Keyframe Grid */}
      {filteredScenes.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#11171E] p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#F4F6F8]">No scenes match the current filter</p>
          <p className="text-sm text-[#8E9BA8]">
            Clear your search query or reset the Act and Camera Angle filters to view all {scenes.length} keyframes.
          </p>
          <button
            type="button"
            onClick={() => {
              setActFilter('all');
              setStageFilter('all');
              setShotFilter('all');
              setQuery('');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-[#D99B38] text-[#0A0E12] text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredScenes.map((scene) => {
            const actDef = ACT_DEFINITIONS.find((a) => a.act === scene.act) ?? ACT_DEFINITIONS[0];
            const numLabel = scene.sceneNumber < 10 ? `0${scene.sceneNumber}` : `${scene.sceneNumber}`;

            return (
              <article
                key={scene.sceneNumber}
                onClick={() => onSelectScene(scene.sceneNumber)}
                className="group rounded-xl border border-white/10 hover:border-[#D99B38]/60 bg-[#11171E] overflow-hidden flex flex-col transition-colors cursor-pointer"
              >
                {/* 16:9 Visual Container */}
                <div className="relative aspect-video bg-[#070A0D] border-b border-white/10 overflow-hidden">
                  {scene.imagePath && !failedImages[scene.sceneNumber] ? (
                    scene.previousImagePath ? (
                      <div className="w-full h-full grid grid-cols-2 gap-1.5 p-2 items-center bg-[#070A0D]">
                        <div className="relative aspect-video rounded overflow-hidden border border-white/15 bg-[#0A0E12]">
                          <img
                            src={scene.previousImagePath}
                            alt={`Scene ${numLabel} Previous — ${scene.title}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                          />
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono-tabular text-[#A8B3BE]">
                            Old
                          </span>
                        </div>
                        <div className="relative aspect-video rounded overflow-hidden border border-[#D99B38]/60 bg-[#0A0E12]">
                          <img
                            src={scene.imagePath}
                            alt={`Scene ${numLabel} New — ${scene.title}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [scene.sceneNumber]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono-tabular text-[#D99B38]">
                            New
                          </span>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={scene.imagePath}
                        alt={`Scene ${numLabel} — ${scene.title}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [scene.sceneNumber]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    )
                  ) : (
                    <SceneFallbackArt scene={scene} actDef={actDef} compact />
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {/* Clean Unboxed Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8E9BA8]">
                      <span className="font-mono-tabular text-[#D99B38]">
                        {numLabel} · {scene.timestamp} · {actDef.roman}
                      </span>
                      <span
                        className={
                          scene.auditStatus === 'passed'
                            ? 'text-[#4FD1C5]'
                            : scene.auditStatus === 'flagged'
                            ? 'text-rose-400'
                            : 'text-[#8E9BA8]'
                        }
                      >
                        {scene.auditStatus === 'passed'
                          ? 'Verified'
                          : scene.auditStatus === 'flagged'
                          ? 'Flagged'
                          : 'Prompt Ready'}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-semibold text-[#F4F6F8] group-hover:text-[#F8E7C8] transition-colors">
                      {scene.title}
                    </h2>

                    <p className="text-xs text-[#A8B3BE] line-clamp-2 leading-relaxed">
                      {scene.emotionalPurpose}
                    </p>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-tabular text-[#8E9BA8] truncate">
                      {scene.filename}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label
                        onClick={(e) => e.stopPropagation()}
                        title="Upload rendered PNG/JPG for this scene"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-white/15 hover:border-white/30 text-[11px] text-[#C4CDD5] hover:text-white cursor-pointer"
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
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, scene)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1B2530] hover:bg-[#24313F] border border-white/15 text-[11px] text-[#F4F6F8] cursor-pointer"
                      >
                        {copiedId === scene.sceneNumber ? (
                          <>
                            <Check className="w-3 h-3 text-[#4FD1C5]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Prompt</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

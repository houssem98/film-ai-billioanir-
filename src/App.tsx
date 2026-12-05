import { useEffect, useState } from 'react';
import { AnimaticPlayerModal } from './components/AnimaticPlayerModal';
import { CharacterBibleView } from './components/CharacterBibleView';
import { ContinuityAuditView } from './components/ContinuityAuditView';
import { OverviewView } from './components/OverviewView';
import { ProductionBookView } from './components/ProductionBookView';
import { SceneInspectorModal } from './components/SceneInspectorModal';
import { StoryboardGridView } from './components/StoryboardGridView';
import { UpdatedScenesView } from './components/UpdatedScenesView';
import {
  generateProductionBibleMarkdown,
  INITIAL_CHARACTER_REFERENCES,
  INITIAL_SCENES,
} from './data/saltAndStatic';
import type {
  AuditStatus,
  CharacterReference,
  ContinuityChecklist,
  StoryboardScene,
} from './types/storyboard';

type StudioTab = 'overview' | 'bible' | 'board' | 'update' | 'audit' | 'book';

const STORAGE_KEY_FRAMES = 'salt_static_uploaded_frames_v3';
const STORAGE_KEY_OVERRIDES = 'salt_static_scene_overrides_v3';

interface PersistedSceneOverride {
  auditStatus?: AuditStatus;
  auditNotes?: string;
  continuityChecks?: ContinuityChecklist;
  prompt?: StoryboardScene['prompt'];
  seedanceMotionNote?: string;
  isUpdated?: boolean;
  updateTag?: string;
}

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function compressDataUrlForStorage(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1280;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [references, setReferences] = useState<CharacterReference[]>(INITIAL_CHARACTER_REFERENCES);
  const [scenes, setScenes] = useState<StoryboardScene[]>(() => {
    const savedFrames = loadJsonStorage<Record<number, string>>(STORAGE_KEY_FRAMES, {});
    const savedOverrides = loadJsonStorage<Record<number, PersistedSceneOverride>>(
      STORAGE_KEY_OVERRIDES,
      {}
    );

    return INITIAL_SCENES.map((s) => {
      const uploaded = savedFrames[s.sceneNumber];
      const override = savedOverrides[s.sceneNumber];
      return {
        ...s,
        imagePath: uploaded ?? s.imagePath,
        isUpdated: override?.isUpdated ?? (uploaded ? true : s.isUpdated),
        updateTag: override?.updateTag ?? (uploaded ? 'Custom Upload' : s.updateTag),
        auditStatus: override?.auditStatus ?? (uploaded ? 'pending' : s.auditStatus),
        auditNotes: override?.auditNotes ?? s.auditNotes,
        continuityChecks: override?.continuityChecks ?? s.continuityChecks,
        prompt: override?.prompt ?? s.prompt,
        seedanceMotionNote: override?.seedanceMotionNote ?? s.seedanceMotionNote,
      };
    });
  });

  const [selectedSceneNumber, setSelectedSceneNumber] = useState<number | null>(null);
  const [showAnimatic, setShowAnimatic] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const persistSceneOverride = (sceneNumber: number, patch: PersistedSceneOverride) => {
    try {
      const existing = loadJsonStorage<Record<number, PersistedSceneOverride>>(
        STORAGE_KEY_OVERRIDES,
        {}
      );
      existing[sceneNumber] = { ...existing[sceneNumber], ...patch };
      localStorage.setItem(STORAGE_KEY_OVERRIDES, JSON.stringify(existing));
    } catch {
      // Storage quota fallback: keep in React state
    }
  };

  const persistUploadedFrame = (sceneNumber: number, dataUrl: string) => {
    const existing = loadJsonStorage<Record<number, string>>(STORAGE_KEY_FRAMES, {});
    try {
      existing[sceneNumber] = dataUrl;
      localStorage.setItem(STORAGE_KEY_FRAMES, JSON.stringify(existing));
    } catch {
      void compressDataUrlForStorage(dataUrl).then((compressed) => {
        try {
          existing[sceneNumber] = compressed;
          localStorage.setItem(STORAGE_KEY_FRAMES, JSON.stringify(existing));
        } catch {
          // Storage quota fallback: keep in React state
        }
      });
    }
  };

  const handleToggleRefLock = (id: string) => {
    setReferences((prev) =>
      prev.map((r) => (r.id === id ? { ...r, locked: !r.locked } : r))
    );
  };

  const handleUploadFrame = (sceneNumber: number, dataUrl: string) => {
    const notes = 'Custom keyframe uploaded; ready for Stage 7 Vision Audit.';
    persistUploadedFrame(sceneNumber, dataUrl);
    persistSceneOverride(sceneNumber, {
      auditStatus: 'pending',
      auditNotes: notes,
      isUpdated: true,
      updateTag: 'Custom Upload',
    });
    setScenes((prev) =>
      prev.map((s) =>
        s.sceneNumber === sceneNumber
          ? {
              ...s,
              imagePath: dataUrl,
              isUpdated: true,
              updateTag: 'Custom Upload',
              auditStatus: 'pending',
              auditNotes: notes,
            }
          : s
      )
    );
  };

  const handleUpdateScenePrompt = (
    sceneNumber: number,
    updatedPrompt: StoryboardScene['prompt'],
    seedanceMotionNote: string
  ) => {
    persistSceneOverride(sceneNumber, { prompt: updatedPrompt, seedanceMotionNote });
    setScenes((prev) =>
      prev.map((s) =>
        s.sceneNumber === sceneNumber
          ? { ...s, prompt: updatedPrompt, seedanceMotionNote }
          : s
      )
    );
  };

  const handleUpdateAudit = (sceneNumber: number, status: AuditStatus, notes: string) => {
    persistSceneOverride(sceneNumber, { auditStatus: status, auditNotes: notes });
    setScenes((prev) =>
      prev.map((s) =>
        s.sceneNumber === sceneNumber
          ? { ...s, auditStatus: status, auditNotes: notes }
          : s
      )
    );
  };

  const handleToggleCheck = (sceneNumber: number, key: keyof ContinuityChecklist) => {
    setScenes((prev) =>
      prev.map((s) => {
        if (s.sceneNumber !== sceneNumber) return s;
        const nextChecks = { ...s.continuityChecks, [key]: !s.continuityChecks[key] };
        const allPassed = Object.values(nextChecks).every(Boolean);
        const nextStatus: AuditStatus = allPassed ? 'passed' : 'flagged';
        persistSceneOverride(sceneNumber, {
          continuityChecks: nextChecks,
          auditStatus: nextStatus,
        });
        return {
          ...s,
          continuityChecks: nextChecks,
          auditStatus: nextStatus,
        };
      })
    );
  };

  const handleQuickExportBible = () => {
    const md = generateProductionBibleMarkdown(scenes);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SALT_AND_STATIC_${scenes.length}_FRAME_PRODUCTION_BIBLE.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedScene =
    selectedSceneNumber !== null
      ? scenes.find((s) => s.sceneNumber === selectedSceneNumber) ?? null
      : null;

  const navItems: { id: StudioTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'bible', label: 'Character Bible' },
    { id: 'board', label: `${scenes.length}-Frame Board` },
    { id: 'update', label: 'Update' },
    { id: 'audit', label: 'Continuity Audit' },
    { id: 'book', label: 'Production Book' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0E12] text-[#E8ECEF]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0E12]/95 backdrop-blur-md">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-2xl font-semibold tracking-tight text-[#F4F6F8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Salt &amp; Static
          </button>

          {/* Zone 2: 5 Single-line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`text-sm font-medium pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'text-[#F4F6F8] border-[#D99B38]'
                    : 'text-[#9AA6B2] border-transparent hover:text-[#E8ECEF]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={handleQuickExportBible}
            className="bg-[#D99B38] hover:bg-[#E4AA4A] text-[#0A0E12] text-xs font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Export Bible
          </button>
        </div>

        {/* Mobile Secondary Nav */}
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex items-center gap-4 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`text-xs font-medium py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id ? 'text-[#D99B38]' : 'text-[#9AA6B2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10">
        {activeTab === 'overview' && (
          <OverviewView
            scenes={scenes}
            onNavigate={setActiveTab}
            onSelectScene={setSelectedSceneNumber}
          />
        )}
        {activeTab === 'bible' && (
          <CharacterBibleView
            references={references}
            totalScenes={scenes.length}
            onToggleLock={handleToggleRefLock}
          />
        )}
        {activeTab === 'board' && (
          <StoryboardGridView
            scenes={scenes}
            onSelectScene={setSelectedSceneNumber}
            onUploadFrame={handleUploadFrame}
            onOpenAnimatic={() => setShowAnimatic(true)}
          />
        )}
        {activeTab === 'update' && (
          <UpdatedScenesView
            scenes={scenes}
            onSelectScene={setSelectedSceneNumber}
            onUploadFrame={handleUploadFrame}
            onOpenAnimatic={() => setShowAnimatic(true)}
          />
        )}
        {activeTab === 'audit' && (
          <ContinuityAuditView
            scenes={scenes}
            onSelectScene={setSelectedSceneNumber}
            onUploadFrame={handleUploadFrame}
            onUpdateAudit={handleUpdateAudit}
            onToggleCheck={handleToggleCheck}
          />
        )}
        {activeTab === 'book' && (
          <ProductionBookView
            scenes={scenes}
            onSelectScene={setSelectedSceneNumber}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/10 mt-16">
        <div className="max-w-[1360px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E9BA8]">
          <span>Salt &amp; Static — Six-Act Storyboard &amp; Continuity Studio</span>
          <span>16:9 Anamorphic · Kodak Vision3 500T · Dreamina Seedance 2.5</span>
        </div>
      </footer>

      {selectedScene && (
        <SceneInspectorModal
          scene={selectedScene}
          totalScenes={scenes.length}
          onClose={() => setSelectedSceneNumber(null)}
          onNavigateScene={setSelectedSceneNumber}
          onUploadFrame={handleUploadFrame}
          onUpdateScenePrompt={handleUpdateScenePrompt}
          onUpdateAudit={handleUpdateAudit}
        />
      )}

      {showAnimatic && (
        <AnimaticPlayerModal
          scenes={scenes}
          onClose={() => setShowAnimatic(false)}
          onInspectScene={(num) => setSelectedSceneNumber(num)}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AnimaticPlayerModal } from './components/AnimaticPlayerModal';
import { CharacterBibleView } from './components/CharacterBibleView';
import { ContinuityAuditView } from './components/ContinuityAuditView';
import { OverviewView } from './components/OverviewView';
import { ProductionBookView } from './components/ProductionBookView';
import { SceneInspectorModal } from './components/SceneInspectorModal';
import { StoryboardGridView } from './components/StoryboardGridView';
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

type StudioTab = 'overview' | 'bible' | 'board' | 'audit' | 'book';

const STORAGE_KEY_FRAMES = 'salt_static_uploaded_frames_v3';

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [references, setReferences] = useState<CharacterReference[]>(INITIAL_CHARACTER_REFERENCES);
  const [scenes, setScenes] = useState<StoryboardScene[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FRAMES);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<number, string>;
        return INITIAL_SCENES.map((s) =>
          parsed[s.sceneNumber]
            ? { ...s, imagePath: parsed[s.sceneNumber], auditStatus: 'pending' }
            : s
        );
      }
    } catch {
      // Ignore malformed storage
    }
    return INITIAL_SCENES;
  });

  const [selectedSceneNumber, setSelectedSceneNumber] = useState<number | null>(null);
  const [showAnimatic, setShowAnimatic] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const persistUploadedFrame = (sceneNumber: number, dataUrl: string) => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY_FRAMES) || '{}') as Record<
        number,
        string
      >;
      existing[sceneNumber] = dataUrl;
      localStorage.setItem(STORAGE_KEY_FRAMES, JSON.stringify(existing));
    } catch {
      // Storage quota fallback: keep in React state
    }
  };

  const handleToggleRefLock = (id: string) => {
    setReferences((prev) =>
      prev.map((r) => (r.id === id ? { ...r, locked: !r.locked } : r))
    );
  };

  const handleUploadFrame = (sceneNumber: number, dataUrl: string) => {
    persistUploadedFrame(sceneNumber, dataUrl);
    setScenes((prev) =>
      prev.map((s) =>
        s.sceneNumber === sceneNumber
          ? {
              ...s,
              imagePath: dataUrl,
              auditStatus: 'pending',
              auditNotes: 'Custom keyframe uploaded; ready for Stage 7 Vision Audit.',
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
    setScenes((prev) =>
      prev.map((s) =>
        s.sceneNumber === sceneNumber
          ? { ...s, prompt: updatedPrompt, seedanceMotionNote }
          : s
      )
    );
  };

  const handleUpdateAudit = (sceneNumber: number, status: AuditStatus, notes: string) => {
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
        return {
          ...s,
          continuityChecks: nextChecks,
          auditStatus: allPassed ? 'passed' : 'flagged',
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
        {activeTab === 'audit' && (
          <ContinuityAuditView
            scenes={scenes}
            onSelectScene={setSelectedSceneNumber}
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

import React, { useState } from 'react';
import { ArrowRight, FileText, Loader2, Upload } from 'lucide-react';
import { ACT_DEFINITIONS } from '../data/saltAndStatic';
import type { StoryboardScene } from '../types/storyboard';

interface ScreenplayAnalysis {
  detectedActs: number;
  detectedScenes: number;
  characterLocks: string[];
  weatherArc: string[];
  continuityDirectives: string[];
  summary: string;
}

interface OverviewViewProps {
  scenes: StoryboardScene[];
  onNavigate: (tab: 'overview' | 'bible' | 'board' | 'audit' | 'book') => void;
  onSelectScene: (sceneNumber: number) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  scenes,
  onNavigate,
  onSelectScene,
}) => {
  const [briefMarkdown, setBriefMarkdown] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ScreenplayAnalysis | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const renderedCount = scenes.filter((s) => Boolean(s.imagePath)).length;
  const passedCount = scenes.filter((s) => s.auditStatus === 'passed').length;
  const anchorScene = scenes[0];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBriefMarkdown(text);
  };

  const handleAnalyzeBrief = async () => {
    if (briefMarkdown.trim().length < 40) {
      setAnalysisError('Paste at least 40 characters of screenplay or production brief markdown.');
      return;
    }
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const response = await fetch('/api/analyze-screenplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdown: briefMarkdown }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Screenplay analysis failed.');
      }
      setAnalysisResult(data.analysis);
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to analyze screenplay.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-14">
      {/* Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div className="space-y-5">
            <p className="text-xs font-mono-tabular tracking-wide text-[#9AA6B2]">
              Six-Act Mediterranean Featurette · Dreamina Seedance 2.5 System
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#F4F6F8] leading-[1.08] text-balance">
              One film. Two locked identities. {scenes.length === 41 ? 'Forty-one' : scenes.length} cinematic keyframes.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#A8B3BE] max-w-prose">
              A complete 6-minute storyboard production workspace for <em className="text-[#E8ECEF] not-italic font-medium">Salt &amp; Static</em>—following 24-year-old Tunisian migrant Ali and his small dairy goat hidden in a worn canvas bag across an overcrowded night crossing, a violent thunderstorm wreck, open-sea fear and faithful return, a fogbound goat chorus, and sunrise rescue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-8">
            <button
              type="button"
              onClick={() => onNavigate('board')}
              className="inline-flex items-center gap-2 bg-[#D99B38] hover:bg-[#E4AA4A] text-[#0A0E12] font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open {scenes.length}-Frame Board</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bible')}
              className="inline-flex items-center gap-2 border border-white/15 hover:border-white/30 bg-[#11171E] text-[#E8ECEF] font-medium text-sm px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Review Character Bible</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <button
            type="button"
            onClick={() => onSelectScene(1)}
            className="group relative block w-full h-full min-h-[280px] rounded-xl overflow-hidden border border-white/10 bg-[#11171E] text-left cursor-pointer"
          >
            {anchorScene.imagePath && !heroImgFailed ? (
              <img
                src={anchorScene.imagePath}
                alt={`Scene 01 — ${anchorScene.title}`}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] flex flex-col justify-end p-6 bg-gradient-to-br from-[#071218] via-[#14333C] to-[#0A0E12]">
                <p className="font-display text-2xl text-[#F4F6F8]">Scene 01 — {anchorScene.title}</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono-tabular text-[#D99B38]">
                  {anchorScene.filename} · {anchorScene.timestamp} · Act I
                </p>
                <p className="font-display text-2xl font-semibold text-[#F4F6F8]">
                  {anchorScene.title}
                </p>
                <p className="text-xs text-[#C4CDD5]">
                  {anchorScene.cameraComposition} · {anchorScene.lensSpec} · Kodak Vision3 500T
                </p>
              </div>
              <span className="text-xs font-medium text-[#E8ECEF] border-b border-white/30 pb-0.5 whitespace-nowrap shrink-0">
                Inspect Scene 01
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Full-Width 4-Column Production Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-white/10 bg-[#11171E]/60">
        <div className="p-6 border-b lg:border-b-0 border-r border-white/10 space-y-1">
          <p className="text-xs text-[#8E9BA8]">Storyboard Keyframes</p>
          <p className="text-2xl font-semibold font-mono-tabular text-[#F4F6F8]">
            {scenes.length} <span className="text-sm font-normal text-[#8E9BA8]">({renderedCount} rendered)</span>
          </p>
        </div>
        <div className="p-6 border-b lg:border-b-0 lg:border-r border-white/10 space-y-1">
          <p className="text-xs text-[#8E9BA8]">Runtime &amp; Structure</p>
          <p className="text-2xl font-semibold font-mono-tabular text-[#F4F6F8]">
            06:00 <span className="text-sm font-normal text-[#8E9BA8]">across 6 Acts</span>
          </p>
        </div>
        <div className="p-6 border-r border-white/10 space-y-1">
          <p className="text-xs text-[#8E9BA8]">Canonical References</p>
          <p className="text-2xl font-semibold font-mono-tabular text-[#F4F6F8]">
            4 / 4 <span className="text-sm font-normal text-[#4FD1C5]">Locked</span>
          </p>
        </div>
        <div className="p-6 space-y-1">
          <p className="text-xs text-[#8E9BA8]">Continuity Audit</p>
          <p className="text-2xl font-semibold font-mono-tabular text-[#F4F6F8]">
            {passedCount} / {scenes.length} <span className="text-sm font-normal text-[#8E9BA8]">Verified</span>
          </p>
        </div>
      </section>

      {/* Six-Act Continuity Progression */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-semibold text-[#F4F6F8]">
              Six-Act Visual &amp; Weather Continuity
            </h2>
            <p className="text-sm text-[#9AA6B2]">
              Progressive weather, vessel state, lighting temperature, and wardrobe weathering across the Mediterranean crossing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="text-sm text-[#D99B38] hover:text-[#EBB355] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Complete {scenes.length}-Scene Index
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {ACT_DEFINITIONS.map((act) => (
            <div
              key={act.act}
              className="rounded-xl border border-white/10 bg-[#11171E] p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-tabular text-[#D99B38]">
                    {act.roman} · {act.sceneRange}
                  </span>
                  <span className="text-xs font-mono-tabular text-[#8E9BA8]">{act.timeRange}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#F4F6F8]">{act.title}</h3>
                <p className="text-sm text-[#A8B3BE] leading-relaxed">{act.summary}</p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[#8E9BA8] shrink-0">Weather</span>
                  <span className="text-[#DDE4EA] text-right">{act.weather}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#8E9BA8] shrink-0">Lighting</span>
                  <span className="text-[#DDE4EA] text-right">{act.lighting}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#8E9BA8] shrink-0">Wardrobe</span>
                  <span className="text-[#DDE4EA] text-right">{act.clothingState}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[#8E9BA8]">Grade Palette</span>
                  <div className="flex items-center gap-1.5">
                    {act.paletteHex.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="w-5 h-3 rounded-sm border border-white/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stage 1 Document Analysis Tool */}
      <section className="rounded-xl border border-white/10 bg-[#11171E] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#F4F6F8]">
              Stage 1 — Screenplay &amp; Production Brief Analyzer
            </h2>
            <p className="text-sm text-[#9AA6B2]">
              Paste or upload an updated Markdown screenplay brief to extract act counts, character identity locks, and weather continuity checks.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-[#161E27] hover:border-white/30 text-xs font-medium text-[#E8ECEF] cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>Load .md File</span>
            <input type="file" accept=".md,.txt" onChange={handleFileUpload} className="sr-only" />
          </label>
        </div>

        <textarea
          value={briefMarkdown}
          onChange={(e) => setBriefMarkdown(e.target.value)}
          rows={4}
          placeholder="Paste SALT & STATIC screenplay or production brief markdown here..."
          className="w-full rounded-lg border border-white/10 bg-[#0A0E12] px-4 py-3 text-sm text-[#E8ECEF] placeholder:text-[#667380] focus:outline-none focus:border-[#D99B38]"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          {analysisError ? (
            <p className="text-xs text-rose-400">{analysisError}</p>
          ) : (
            <p className="text-xs text-[#8E9BA8]">
              Analyzes alignment with the 6-Act structure, Ali &amp; Goat identity locks, and Seedance 2.5 continuity rules.
            </p>
          )}
          <button
            type="button"
            onClick={handleAnalyzeBrief}
            disabled={analyzing}
            className="inline-flex items-center gap-2 bg-[#1B2530] hover:bg-[#24313F] disabled:opacity-50 border border-white/15 text-[#F4F6F8] text-sm font-medium px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>{analyzing ? 'Analyzing Brief...' : 'Analyze Brief'}</span>
          </button>
        </div>

        {analysisResult && (
          <div className="pt-5 border-t border-white/10 grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <p className="text-xs font-mono-tabular text-[#D99B38]">
                Detected: {analysisResult.detectedActs} Acts · {analysisResult.detectedScenes} Scenes
              </p>
              <p className="text-[#C4CDD5] leading-relaxed">{analysisResult.summary}</p>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Extracted Character Locks</p>
              <ul className="space-y-1 text-xs text-[#A8B3BE] list-disc list-inside">
                {analysisResult.characterLocks.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Weather &amp; Continuity Directives</p>
              <ul className="space-y-1 text-xs text-[#A8B3BE] list-disc list-inside">
                {analysisResult.weatherArc.concat(analysisResult.continuityDirectives).slice(0, 6).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

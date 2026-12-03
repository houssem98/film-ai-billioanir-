import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  generateProductionBibleMarkdown,
  MASTER_NEGATIVE_PROMPT,
} from '../data/saltAndStatic';
import type { StoryboardScene } from '../types/storyboard';

interface ProductionBookViewProps {
  scenes: StoryboardScene[];
  onSelectScene: (sceneNumber: number) => void;
}

export const ProductionBookView: React.FC<ProductionBookViewProps> = ({
  scenes,
  onSelectScene,
}) => {
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedNegative, setCopiedNegative] = useState(false);

  const markdownDocument = useMemo(() => generateProductionBibleMarkdown(scenes), [scenes]);

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownDocument], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SALT_AND_STATIC_${scenes.length}_FRAME_PRODUCTION_BIBLE.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const payload = scenes.map((s) => ({
      sceneNumber: s.sceneNumber,
      filename: s.filename,
      act: s.act,
      timestamp: s.timestamp,
      title: s.title,
      characters: s.characters,
      requiredRefs: s.requiredRefs,
      location: s.location,
      cameraComposition: s.cameraComposition,
      lensSpec: s.lensSpec,
      lightingSummary: s.lightingSummary,
      emotionalPurpose: s.emotionalPurpose,
      seedanceMotionNote: s.seedanceMotionNote,
      prompt: s.prompt,
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SALT_AND_STATIC_${scenes.length}_SCENE_SHOTLIST.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(markdownDocument);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 1800);
  };

  const handleCopyNegative = async () => {
    await navigator.clipboard.writeText(MASTER_NEGATIVE_PROMPT);
    setCopiedNegative(true);
    setTimeout(() => setCopiedNegative(false), 1800);
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono-tabular text-[#D99B38]">
            Master Production Export · Dreamina Seedance 2.5 Ready
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#F4F6F8] text-balance">
            Complete {scenes.length}-Scene Index &amp; Production Book
          </h1>
          <p className="text-sm text-[#A8B3BE]">
            Export the full structured Markdown prompt document with all {scenes.length} A–I scene prompts, canonical references, and I2V motion directives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-[#11171E] hover:border-white/30 text-xs font-medium text-[#E8ECEF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedMarkdown ? (
              <Check className="w-3.5 h-3.5 text-[#4FD1C5]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedMarkdown ? 'Copied Markdown' : `Copy All ${scenes.length} Prompts`}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/15 bg-[#11171E] hover:border-white/30 text-xs font-medium text-[#E8ECEF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JSON Shotlist</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D99B38] hover:bg-[#E4AA4A] text-[#0A0E12] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Production .md</span>
          </button>
        </div>
      </header>

      {/* Master Negative Prompt Block */}
      <section className="rounded-xl border border-white/10 bg-[#11171E] p-6 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#F4F6F8]">
            Master Negative Prompt Lock
          </h2>
          <button
            type="button"
            onClick={handleCopyNegative}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 hover:border-white/30 text-xs text-[#E8ECEF] cursor-pointer"
          >
            {copiedNegative ? (
              <Check className="w-3.5 h-3.5 text-[#4FD1C5]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedNegative ? 'Copied' : 'Copy Negative Block'}</span>
          </button>
        </div>
        <p className="text-xs font-mono-tabular text-[#A8B3BE] leading-relaxed">
          {MASTER_NEGATIVE_PROMPT}
        </p>
      </section>

      {/* Stage 1 Full 40-Scene Index Table */}
      <section className="rounded-xl border border-white/10 bg-[#11171E] overflow-x-auto">
        <div className="p-6 border-b border-white/10">
          <h2 className="font-display text-2xl font-semibold text-[#F4F6F8]">
            Stage 1 — Authoritative {scenes.length}-Scene Production Index
          </h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="border-b border-white/10 text-[11px] font-mono-tabular text-[#8E9BA8]">
              <th className="py-3 px-4">Scene</th>
              <th className="py-3 px-3">Time</th>
              <th className="py-3 px-3">Act</th>
              <th className="py-3 px-3">Title &amp; Location</th>
              <th className="py-3 px-3">Characters</th>
              <th className="py-3 px-3">Camera</th>
              <th className="py-3 px-3">Lighting</th>
              <th className="py-3 px-4">Refs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-xs">
            {scenes.map((s) => (
              <tr
                key={s.sceneNumber}
                onClick={() => onSelectScene(s.sceneNumber)}
                className="hover:bg-white/[0.025] cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 font-mono-tabular text-[#D99B38]">
                  {s.sceneNumber < 10 ? `0${s.sceneNumber}` : s.sceneNumber}
                </td>
                <td className="py-3 px-3 font-mono-tabular text-[#C4CDD5]">{s.timestamp}</td>
                <td className="py-3 px-3 font-mono-tabular text-[#8E9BA8]">Act {s.act}</td>
                <td className="py-3 px-3">
                  <span className="font-medium text-[#F4F6F8] block">{s.title}</span>
                  <span className="text-[11px] text-[#8E9BA8]">{s.location}</span>
                </td>
                <td className="py-3 px-3 font-mono-tabular text-[#C4CDD5]">
                  {s.characters.join(', ')}
                </td>
                <td className="py-3 px-3 text-[#C4CDD5]">{s.cameraComposition}</td>
                <td className="py-3 px-3 text-[#A8B3BE] max-w-xs">{s.lightingSummary}</td>
                <td className="py-3 px-4 font-mono-tabular text-[#D99B38]">
                  {s.requiredRefs.join(', ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Full Markdown Document Preview */}
      <section className="rounded-xl border border-white/10 bg-[#11171E] overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#F4F6F8]">
            Compiled Markdown Production Prompt Book
          </h2>
          <span className="text-xs font-mono-tabular text-[#8E9BA8]">
            {markdownDocument.length.toLocaleString()} characters
          </span>
        </div>
        <pre className="p-6 text-xs font-mono-tabular text-[#C4CDD5] overflow-x-auto max-h-[540px] leading-relaxed whitespace-pre-wrap">
          {markdownDocument}
        </pre>
      </section>
    </div>
  );
};

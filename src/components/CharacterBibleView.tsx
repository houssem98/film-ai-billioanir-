import React, { useState } from 'react';
import { Check, Download, Lock, Unlock } from 'lucide-react';
import { CHARACTER_BIBLE } from '../data/saltAndStatic';
import type { CharacterReference } from '../types/storyboard';

interface CharacterBibleViewProps {
  references: CharacterReference[];
  totalScenes?: number;
  onToggleLock: (id: string) => void;
}

export const CharacterBibleView: React.FC<CharacterBibleViewProps> = ({
  references,
  totalScenes = 41,
  onToggleLock,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-12">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-mono-tabular text-[#D99B38]">
          Stage 2 · Canonical Identity Lock
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#F4F6F8] text-balance">
          Character Bible &amp; Canonical Reference Frames
        </h1>
        <p className="text-sm text-[#A8B3BE] leading-relaxed">
          All four 16:9 reference keyframes below lock Ali and the young Tunisian dairy goat across all {totalScenes} scenes. Reuse these exact visual references inside Dreamina Seedance 2.5 rather than relying on text alone.
        </p>
      </header>

      {/* 4 Canonical References Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {references.map((refItem) => (
          <article
            key={refItem.id}
            className="rounded-xl border border-white/10 bg-[#11171E] overflow-hidden flex flex-col"
          >
            <div className="relative aspect-video bg-[#070A0D] border-b border-white/10 overflow-hidden">
              {!failedImages[refItem.id] ? (
                <img
                  src={refItem.imagePath}
                  alt={`${refItem.code} — ${refItem.title}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [refItem.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#11171E] to-[#0A0E12]">
                  <p className="font-mono-tabular text-xs text-[#D99B38]">{refItem.code}</p>
                  <p className="font-display text-2xl text-[#F4F6F8] mt-1">{refItem.title}</p>
                </div>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#9AA6B2]">
                    <span className="font-mono-tabular text-[#D99B38] font-medium">
                      {refItem.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{refItem.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className={refItem.locked ? 'text-[#4FD1C5]' : 'text-amber-400'}>
                      {refItem.locked ? 'Identity Locked' : 'Unlocked'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={refItem.imagePath}
                      download={`${refItem.id}.jpg`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#C4CDD5] hover:text-white border border-white/15 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onToggleLock(refItem.id)}
                      className="inline-flex items-center gap-1.5 text-xs border border-white/15 hover:border-white/30 px-3 py-1.5 rounded-md text-[#E8ECEF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {refItem.locked ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#4FD1C5]" />
                          <span>Locked</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Lock Ref</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <h2 className="font-display text-2xl font-semibold text-[#F4F6F8]">
                  {refItem.title}
                </h2>
                <p className="text-sm text-[#A8B3BE] leading-relaxed">{refItem.purpose}</p>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-4 border-t border-white/10">
                {refItem.identityTraits.map((trait) => (
                  <li key={trait} className="flex items-start gap-2 text-xs text-[#C4CDD5]">
                    <Check className="w-3.5 h-3.5 text-[#D99B38] shrink-0 mt-0.5" />
                    <span>{trait}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* Fixed Specification Tables */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/10 bg-[#11171E] p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-mono-tabular text-[#D99B38]">{CHARACTER_BIBLE.ali.id}</p>
            <h3 className="font-display text-2xl font-semibold text-[#F4F6F8]">
              Character A — {CHARACTER_BIBLE.ali.name}
            </h3>
            <p className="text-sm text-[#9AA6B2]">{CHARACTER_BIBLE.ali.summary}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-white/10 text-sm">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Fixed Physical Characteristics</p>
              <ul className="space-y-1.5 text-xs text-[#A8B3BE]">
                {CHARACTER_BIBLE.ali.physical.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Fixed Wardrobe Lock</p>
              <ul className="space-y-1.5 text-xs text-[#A8B3BE]">
                {CHARACTER_BIBLE.ali.clothing.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#11171E] p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-mono-tabular text-[#D99B38]">{CHARACTER_BIBLE.goat.id}</p>
            <h3 className="font-display text-2xl font-semibold text-[#F4F6F8]">
              Character B — {CHARACTER_BIBLE.goat.name}
            </h3>
            <p className="text-sm text-[#9AA6B2]">{CHARACTER_BIBLE.goat.summary}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-white/10 text-sm">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Fixed Anatomy &amp; Markings</p>
              <ul className="space-y-1.5 text-xs text-[#A8B3BE]">
                {CHARACTER_BIBLE.goat.physical.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#F4F6F8]">Strict Continuity Rules</p>
              <ul className="space-y-1.5 text-xs text-[#A8B3BE]">
                {CHARACTER_BIBLE.goat.rules.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import type { ActDefinition, StoryboardScene } from '../types/storyboard';

interface SceneFallbackArtProps {
  scene: StoryboardScene;
  actDef: ActDefinition;
  compact?: boolean;
  hideTextOverlay?: boolean;
}

export const SceneFallbackArt: React.FC<SceneFallbackArtProps> = ({
  scene,
  actDef,
  compact = false,
  hideTextOverlay = false,
}) => {
  const isRoofedBoatScene = scene.act === 1 && (scene.sceneNumber === 6 || scene.sceneNumber === 7);
  const isBloodSharksScene = scene.sceneNumber === 23;

  return (
    <div
      className={`w-full h-full relative flex flex-col justify-between overflow-hidden ${
        hideTextOverlay ? 'p-0' : compact ? 'p-4' : 'p-6 sm:p-8'
      }`}
      style={{
        background: `linear-gradient(135deg, ${actDef.paletteHex[0]} 0%, ${actDef.paletteHex[1]} 68%, ${actDef.paletteHex[2]}30 100%)`,
      }}
    >
      {/* Subtle 16:9 Rule of Thirds Guides */}
      {!hideTextOverlay && (
        <div className="absolute inset-0 pointer-events-none opacity-15">
          <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/30" />
          <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/30" />
          <div className="absolute top-1/3 left-0 right-0 h-px bg-white/30" />
          <div className="absolute top-2/3 left-0 right-0 h-px bg-white/30" />
        </div>
      )}

      {/* Bespoke Inline SVG Composition Preview */}
      {isRoofedBoatScene && (
        <svg
          viewBox="0 0 640 360"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
        >
          {/* Night sea swells */}
          <path
            d="M0 250 Q80 238 160 250 T320 250 T480 250 T640 250 L640 360 L0 360 Z"
            fill="#071218"
            fillOpacity="0.72"
          />
          <path
            d="M0 278 Q90 268 180 280 T360 280 T540 280 T640 276"
            fill="none"
            stroke="#3C6B78"
            strokeOpacity="0.4"
            strokeWidth="2"
          />

          {/* Wooden hull */}
          <path
            d="M115 222 L525 222 L495 268 L145 268 Z"
            fill="#141C22"
            stroke="#596E79"
            strokeOpacity="0.6"
            strokeWidth="2"
          />

          {/* Flat weathered wooden plank roof canopy + vertical timber posts */}
          <rect
            x="148"
            y="108"
            width="344"
            height="14"
            rx="2"
            fill="#2B2118"
            stroke="#C8852E"
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <line x1="170" y1="122" x2="170" y2="222" stroke="#8C6239" strokeWidth="4.5" strokeOpacity="0.8" />
          <line x1="270" y1="122" x2="270" y2="222" stroke="#8C6239" strokeWidth="4.5" strokeOpacity="0.8" />
          <line x1="370" y1="122" x2="370" y2="222" stroke="#8C6239" strokeWidth="4.5" strokeOpacity="0.8" />
          <line x1="470" y1="122" x2="470" y2="222" stroke="#8C6239" strokeWidth="4.5" strokeOpacity="0.8" />

          {/* Hanging amber lanterns under roof canopy */}
          <circle cx="220" cy="144" r="20" fill="#D99B38" fillOpacity="0.25" />
          <circle cx="220" cy="144" r="4.5" fill="#F3B85A" />
          <line x1="220" y1="122" x2="220" y2="140" stroke="#C8852E" strokeWidth="1.5" />

          <circle cx="420" cy="144" r="20" fill="#D99B38" fillOpacity="0.25" />
          <circle cx="420" cy="144" r="4.5" fill="#F3B85A" />
          <line x1="420" y1="122" x2="420" y2="140" stroke="#C8852E" strokeWidth="1.5" />

          {/* Crowded passenger silhouettes + Ali & goat */}
          <ellipse cx="200" cy="204" rx="16" ry="22" fill="#0B1319" />
          <ellipse cx="242" cy="202" rx="17" ry="24" fill="#0E1820" />
          <ellipse cx="290" cy="198" rx="18" ry="26" fill="#13222E" />
          <ellipse cx="348" cy="202" rx="17" ry="24" fill="#0D161D" />
          <ellipse cx="395" cy="204" rx="16" ry="22" fill="#0B1319" />
          <ellipse cx="442" cy="205" rx="15" ry="21" fill="#0B1319" />
          <circle cx="312" cy="204" r="6" fill="#C7B299" fillOpacity="0.9" />
          <ellipse cx="308" cy="202" rx="3" ry="1.8" fill="#593B25" />
        </svg>
      )}

      {isBloodSharksScene && (
        <svg
          viewBox="0 0 640 360"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
        >
          {/* Cold blue-grey sea swells */}
          <ellipse
            cx="320"
            cy="184"
            rx="242"
            ry="100"
            fill="none"
            stroke="#6E8594"
            strokeOpacity="0.24"
            strokeWidth="1.5"
            strokeDasharray="10 8"
          />
          <ellipse
            cx="320"
            cy="184"
            rx="178"
            ry="72"
            fill="none"
            stroke="#6E8594"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeDasharray="8 6"
          />

          {/* Floating broken wooden deck/roof wreckage */}
          <polygon
            points="240,154 405,148 420,206 228,212"
            fill="#2B241E"
            stroke="#73604E"
            strokeWidth="2"
          />
          <line x1="238" y1="172" x2="409" y2="166" stroke="#18130F" strokeWidth="1.5" />
          <line x1="234" y1="190" x2="414" y2="184" stroke="#18130F" strokeWidth="1.5" />

          {/* Ali + small goat silhouettes on wreckage */}
          <ellipse cx="298" cy="168" rx="14" ry="16" fill="#12212E" />
          <ellipse cx="332" cy="176" rx="11" ry="8" fill="#C4B097" fillOpacity="0.9" />
          <circle cx="322" cy="171" r="4.5" fill="#C4B097" fillOpacity="0.95" />

          {/* Thin dilute crimson blood ribbon entering water from goat's left shoulder */}
          <path
            d="M326 188 C318 206, 294 218, 268 224 C246 229, 224 238, 206 236"
            fill="none"
            stroke="#A82D2E"
            strokeOpacity="0.8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M324 194 C308 212, 276 226, 240 230"
            fill="none"
            stroke="#D64547"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Multiple circling shark dorsal fins turning around the wreckage */}
          <path d="M138 134 Q148 110 156 134 Z" fill="#0B1318" stroke="#8CA4B5" strokeOpacity="0.55" />
          <path d="M122 138 Q148 144 174 137" fill="none" stroke="#8CA4B5" strokeOpacity="0.4" strokeWidth="1.5" />

          <path d="M474 120 Q484 98 492 121 Z" fill="#0B1318" stroke="#8CA4B5" strokeOpacity="0.55" />
          <path d="M458 125 Q483 131 508 124" fill="none" stroke="#8CA4B5" strokeOpacity="0.4" strokeWidth="1.5" />

          <path d="M492 238 Q504 214 512 239 Z" fill="#0B1318" stroke="#8CA4B5" strokeOpacity="0.55" />
          <path d="M476 242 Q502 249 528 241" fill="none" stroke="#8CA4B5" strokeOpacity="0.4" strokeWidth="1.5" />

          <path d="M156 258 Q167 234 176 259 Z" fill="#0B1318" stroke="#8CA4B5" strokeOpacity="0.55" />
          <path d="M140 262 Q166 269 192 261" fill="none" stroke="#8CA4B5" strokeOpacity="0.4" strokeWidth="1.5" />
        </svg>
      )}

      {!hideTextOverlay && (
        <>
          {/* Legibility scrim behind bottom text */}
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#070A0D]/90 via-[#070A0D]/45 to-transparent pointer-events-none" />

          {/* Top Camera & Lens Strip */}
          <div className="relative flex items-center justify-between text-[11px] font-mono-tabular text-white/85">
            <span>{compact ? scene.cameraComposition : `16:9 · ${scene.cameraComposition}`}</span>
            <span>{scene.lensSpec}</span>
          </div>

          {/* Bottom Composition & Status Caption */}
          <div className="relative space-y-1 max-w-lg">
            <p className="text-[11px] font-mono-tabular text-[#D99B38]">
              {isRoofedBoatScene
                ? 'Roofed Boat Schematic · Prompt Ready'
                : isBloodSharksScene
                ? 'Blood & Circling Predators Schematic · Prompt Ready'
                : `${scene.characters.join(' + ')} · Prompt Ready`}
            </p>
            {!compact && (
              <p className="font-display text-2xl sm:text-3xl text-white">{scene.title}</p>
            )}
            <p
              className={`text-white/90 leading-relaxed ${
                compact ? 'text-xs line-clamp-2' : 'text-xs sm:text-sm line-clamp-3'
              }`}
            >
              {scene.prompt.narrativeContext}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

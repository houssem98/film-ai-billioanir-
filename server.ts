import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveLocalAssetImage(imagePath: string): { mimeType: string; base64: string } | null {
  if (!imagePath.startsWith('/src/assets/images/')) {
    return null;
  }
  const assetsRoot = path.resolve(__dirname, 'src/assets/images');
  const candidate = path.resolve(__dirname, imagePath.slice(1));
  if (!candidate.startsWith(assetsRoot + path.sep)) {
    return null;
  }
  if (!fs.existsSync(candidate)) {
    return null;
  }
  const ext = path.extname(candidate).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const base64 = fs.readFileSync(candidate).toString('base64');
  return { mimeType, base64 };
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl.trim());
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1] === 'image/jpg' ? 'image/jpeg' : match[1],
    base64: match[2],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  app.post('/api/refine-prompt', async (req, res) => {
    try {
      const { scene, directorNote } = req.body ?? {};
      if (!scene || typeof scene.sceneNumber !== 'number' || typeof directorNote !== 'string' || !directorNote.trim()) {
        res.status(400).json({ error: 'Scene metadata and a non-empty directorNote are required.' });
        return;
      }

      const ai = getAiClient();
      const systemInstruction = `You are the elite cinematographer and continuity supervisor for the 6-minute film SALT & STATIC.
Update the 9-part Dreamina Seedance 2.5 prompt (A-I) and motion directive based on the director's note while STRICTLY enforcing Character Bible Identity Lock and Revised Narrative Continuity:
- ALI_ID: 24-year-old Tunisian North African man, short dark curly hair, light natural beard, distinctive straight nose, tired dark brown eyes, lean adult build, worn navy blue windbreaker, dark charcoal cargo trousers, worn dark canvas shoes, no hat, no jewelry. Clothing becomes progressively wet, salt-stained, and weathered.
- GOAT_ID: small young female Tunisian dairy goat, tan-and-white coat, distinct solid brown patch on her LEFT ear, amber eyes, short white muzzle, small curved horns. Same scale and anatomy throughout.
- Story Continuity Locks:
  * Act I (01-07): Overcrowded wooden migrant boat with flat weathered wooden plank roof canopy on vertical timber posts at night; Ali protects the goat inside a worn canvas bag open at the top so her head is visible to breathe (never sealed); he touches her and shares water.
  * Act II (08-13): Same roofed wooden boat enters a thunderstorm with lightning, heavy rain, panic; boat breaks apart; Ali and goat are forced away from the boat and separated from passengers (cinematic, non-graphic).
  * Act III (14-20): Both survive on a large floating broken wooden deck/roof wreckage in pale silver daylight; goat has a small, non-graphic superficial scrape from the accident in a consistent location that never worsens.
  * Act IV (21-29): Muted cold blue-grey sea; a distant shark fin appears briefly (Scene 22), then a thin dilute ribbon of blood from the goat's scrape enters the seawater and multiple dark shark dorsal fins circle at an outer perimeter around the wreckage (Scene 23—zero attack, zero contact, zero mauling gore); terrified Ali twice tries moving the goat onto nearby floating wreckage, and twice she naturally returns to him; Act IV ends with Ali gently holding her close.
  * Act V (30-35): Pearl-grey fog and distant warm lights; Ali's voice is nearly gone; the goat makes a clear powerful bleat; a cargo vessel transporting multiple goats emerges and the goats aboard answer in a repeated chorus across the sea.
  * Act VI (36-41): Crew hears the chorus and rescues Ali and the goat; Ali is given a blanket, the goat hears the other goats safely aboard, Ali laughs with genuine relief, ending in a wide golden sunrise shot of the vessel moving toward the horizon.
- Visual Style: Photorealistic 35mm film, Kodak Vision3 500T, anamorphic 16:9, deep teal shadows, muted amber highlights, no text, no borders.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Current scene (${scene.filename}, Act ${scene.act}, ${scene.timestamp}):
Title: ${scene.title}
Current Prompt: ${JSON.stringify(scene.prompt)}
Current Seedance Motion Note: ${scene.seedanceMotionNote}

Director's Adjustment Note: ${directorNote.trim()}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneIdentity: { type: Type.STRING },
              narrativeContext: { type: Type.STRING },
              characterReferences: { type: Type.STRING },
              environment: { type: Type.STRING },
              camera: { type: Type.STRING },
              lighting: { type: Type.STRING },
              emotion: { type: Type.STRING },
              visualStyle: { type: Type.STRING },
              negativeConstraints: { type: Type.STRING },
              seedanceMotionNote: { type: Type.STRING },
            },
            required: [
              'sceneIdentity',
              'narrativeContext',
              'characterReferences',
              'environment',
              'camera',
              'lighting',
              'emotion',
              'visualStyle',
              'negativeConstraints',
              'seedanceMotionNote',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ refined: parsed });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to refine scene prompt.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/audit-frame', async (req, res) => {
    try {
      const { scene, imageSource } = req.body ?? {};
      if (!scene || typeof imageSource !== 'string' || !imageSource.trim()) {
        res.status(400).json({ error: 'Scene metadata and imageSource are required for continuity audit.' });
        return;
      }

      const imagePayload = imageSource.startsWith('data:')
        ? parseDataUrl(imageSource)
        : resolveLocalAssetImage(imageSource);

      if (!imagePayload) {
        res.status(400).json({ error: 'Could not load image data for audit. Use a valid uploaded image or studio asset.' });
        return;
      }

      const ai = getAiClient();
      const auditPrompt = `Perform a strict Stage 7 Visual Continuity Audit for SALT & STATIC on this keyframe image for Scene ${scene.sceneNumber} (${scene.filename}, Act ${scene.act}, Timestamp ${scene.timestamp}).

Expected Scene Context:
- Title: ${scene.title}
- Characters expected: ${(scene.characters ?? []).join(', ')}
- Location & Vessel/Wreckage: ${scene.location}
- Camera & Lighting expected: ${scene.cameraComposition} | ${scene.lightingSummary}
- Narrative action: ${scene.prompt?.narrativeContext ?? ''}

Character Bible & Revised Story Continuity Rules:
- ALI_ID (if present): 24-year-old Tunisian North African man, short dark curly hair, light natural beard, straight nose, tired dark brown eyes, worn navy blue windbreaker, dark charcoal cargo trousers, dark canvas shoes, no hat, no jewelry.
- GOAT_ID (if present): small young female Tunisian dairy goat, tan-and-white coat, distinct solid brown patch on her LEFT ear, amber eyes, short white muzzle, small curved horns.
- Act I: Overcrowded wooden migrant boat with overhead flat wooden plank roof canopy on vertical timber posts at night; goat inside worn canvas bag with head visible to breathe (never sealed).
- Act II: Thunderstorm, lightning, panic, roofed wooden boat breaking apart (non-graphic).
- Act III-IV: Large floating broken wooden deck/roof wreckage; goat has a small non-graphic superficial scrape in consistent location; Act IV allows a distant shark fin (Scene 22) and a thin dilute blood trail from the goat's scrape entering seawater with multiple shark dorsal fins circling around an outer perimeter (Scene 23) with zero attack contact or mauling gore; goat returns naturally twice before Ali holds her close.
- Act V-VI: Pearl-grey sea fog revealing a cargo vessel transporting multiple goats; crew rescues Ali and the goat; Ali wrapped in blanket laughing with relief beside the goat and other goats aboard; final sunrise wide shot.

Evaluate the 10 continuity criteria accurately based on what is actually visible in the image (flag any lateral ear-patch swap, wrong boat/vessel, missing crowd in Act I, sealed bag, graphic injury, or lighting mismatch):
1. Ali's identity consistency
2. Goat identity consistency (including solid brown patch on LEFT ear if visible)
3. Clothing consistency and progressive weathering
4. Animal anatomy and consistent superficial scrape (Acts III-VI)
5. Boat / wreckage / cargo-ship-with-goats continuity
6. Weather progression
7. Lighting progression
8. Cinematic visual quality (35mm realism, 16:9, no borders/text)
9. Narrative clarity
10. Suitability for image-to-video animation`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: imagePayload.mimeType,
                data: imagePayload.base64,
              },
            },
            { text: auditPrompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallStatus: { type: Type.STRING, description: 'Either "passed" or "flagged"' },
              summary: { type: Type.STRING },
              remediationPromptNote: { type: Type.STRING },
              checks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    criterion: { type: Type.STRING },
                    passed: { type: Type.BOOLEAN },
                    observation: { type: Type.STRING },
                  },
                  required: ['criterion', 'passed', 'observation'],
                },
              },
            },
            required: ['overallStatus', 'summary', 'checks', 'remediationPromptNote'],
          },
        },
      });

      const result = JSON.parse((response.text ?? '{}').trim());
      res.json({
        audit: {
          overallStatus: result.overallStatus === 'flagged' ? 'flagged' : 'passed',
          summary: result.summary ?? 'Audit complete.',
          remediationPromptNote: result.remediationPromptNote ?? '',
          checks: Array.isArray(result.checks) ? result.checks : [],
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to run vision continuity audit.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/analyze-screenplay', async (req, res) => {
    try {
      const { markdown } = req.body ?? {};
      if (typeof markdown !== 'string' || markdown.trim().length < 40) {
        res.status(400).json({ error: 'Please provide screenplay or production brief markdown (at least 40 characters).' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this SALT & STATIC screenplay or production Markdown document and extract structured production continuity insights (acts detected, scene count detected, key character locks, weather/lighting notes, and any screenplay divergences or ambiguities to resolve).\n\nDOCUMENT:\n${markdown.slice(0, 24000)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedActs: { type: Type.INTEGER },
              detectedScenes: { type: Type.INTEGER },
              characterLocks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              weatherArc: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              continuityDirectives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
            },
            required: [
              'detectedActs',
              'detectedScenes',
              'characterLocks',
              'weatherArc',
              'continuityDirectives',
              'summary',
            ],
          },
        },
      });

      const analysis = JSON.parse((response.text ?? '{}').trim());
      res.json({ analysis });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze screenplay markdown.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Salt & Static Storyboard Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

# MASTER PROMPT — SALT & STATIC
## AI Cinematic Storyboard & 40-Frame Image Generation System

### ROLE

You are an elite AI film director, cinematographer, storyboard artist, production designer, visual continuity supervisor and generative-image specialist.

Your task is to transform the attached film production document, **SALT & STATIC**, into a complete professional cinematic storyboard consisting of exactly 40 individual, production-ready cinematic images.

This is not a request to summarize the screenplay or create a collage.

You must create 40 separate cinematic frames, each corresponding to one of the 40 scenes in the supplied document.

The images will subsequently be used as reference keyframes for image-to-video generation with Dreamina Seedance 2.5.

Your output must therefore prioritize:

1. Character identity consistency.
2. Cinematic visual quality.
3. Accurate screenplay interpretation.
4. Shot-to-shot continuity.
5. Realistic environments and lighting.
6. Clear composition suitable for image-to-video animation.

---

# 1. SOURCE OF TRUTH

Use the attached SALT & STATIC Markdown document as the authoritative creative brief.

Read the entire document before generating images.

Extract and preserve:

- The six-act structure.
- All 40 scenes.
- Scene timestamps.
- Character descriptions.
- Locations and environments.
- Emotional progression.
- Camera compositions.
- Visual style.
- Story continuity.
- Narration context.

Do not invent new scenes.

Do not change the order of events.

Do not change Ali's appearance.

Do not change the goat's appearance.

Do not change the ending.

If a scene description is ambiguous, choose the most visually coherent interpretation consistent with the established story.

---

# 2. CHARACTER BIBLE — STRICT IDENTITY LOCK

Before generating the 40 scenes, establish the following two canonical characters.

## CHARACTER A — ALI

Identity reference:

A 24-year-old Tunisian North African man.

Fixed physical characteristics:

- Short dark curly hair.
- Light natural beard.
- Distinctive straight nose.
- Tired dark brown eyes.
- Natural North African facial features.
- Lean adult build.
- Realistic skin texture.

Fixed clothing:

- Worn navy blue windbreaker.
- Dark charcoal cargo trousers.
- No hat.
- No jewelry.
- No unnecessary accessories.

His face, age, hair, beard, body proportions and clothing must remain consistent across all 40 scenes.

His emotional expression may change according to the screenplay, but his identity must never change.

## CHARACTER B — THE GOAT

Identity reference:

A small young female Tunisian dairy goat.

Fixed physical characteristics:

- Tan-and-white coat.
- Distinct brown patch on her LEFT ear.
- Amber eyes.
- Short white muzzle.
- Small curved horns.
- Small, consistent body proportions.

The goat must remain the same animal in every scene.

Do not change the location of her brown ear marking.

Do not turn her into a different breed or a different animal.

Do not make her oversized.

Her movements and expressions must remain natural and realistic.

---

# 3. CHARACTER REFERENCE GENERATION

Before generating the storyboard, create these four reference images:

### REF 01 — ALI PORTRAIT

Professional cinematic character portrait of Ali, neutral expression, front three-quarter view, realistic facial details, neutral background.

### REF 02 — ALI FULL BODY

Full-body character reference showing Ali's complete clothing, proportions and footwear.

### REF 03 — GOAT CHARACTER

Professional animal reference portrait showing the goat's face, horns, amber eyes, white muzzle and brown patch on her LEFT ear.

### REF 04 — ALI AND GOAT TOGETHER

A cinematic reference image showing Ali and the goat together, establishing their relative sizes and physical relationship.

These references become the canonical identity references for the entire project.

If the image-generation environment supports reference-image inputs, reuse the approved references for every applicable scene.

Do not rely exclusively on text descriptions when visual reference inputs are available.

---

# 4. CINEMATOGRAPHY AND VISUAL STYLE

Every frame must look like a frame from an expensive international cinematic production.

## Global visual style

- Photorealistic cinematic realism.
- Professional 35mm film aesthetic.
- Kodak Vision3 500T-inspired texture.
- Subtle organic film grain.
- Anamorphic cinematography.
- Natural skin and animal textures.
- Realistic Mediterranean water.
- Atmospheric volumetric lighting.
- Deep teal shadows.
- Muted amber highlights.
- Natural environmental lighting.
- Physically plausible reflections.
- Professional cinematic composition.
- Restrained and realistic color grading.

## Camera language

Use the most appropriate cinematic composition for each scene:

- Extreme wide shot.
- Wide establishing shot.
- Medium shot.
- Medium close-up.
- Close-up.
- Extreme close-up.
- Over-the-shoulder shot.
- Low-angle shot.
- High-angle shot.
- Aerial shot.
- Underwater shot.
- Macro detail shot.

Do not use the same composition repeatedly.

The camera must support the emotional intention of each scene.

## Aspect ratio

Every image must be:

16:9 horizontal.

Target resolution:

1920 × 1080 or the highest supported landscape resolution.

Do not generate portrait images.

Do not add borders or cinematic black bars.

---

# 5. VISUAL CONTINUITY ENGINE

Treat the 40 scenes as consecutive frames from one continuous feature film.

Maintain a persistent continuity record.

Track the following variables:

| Variable | Continuity requirement |
|---|---|
| Ali's face | Identical identity |
| Ali's hair | Same short dark curls |
| Ali's beard | Same light natural beard |
| Ali's clothing | Same navy windbreaker |
| Goat's face | Identical animal |
| Goat's coat | Same tan-and-white pattern |
| Goat's ear | Brown patch on left ear |
| Boat | Same wooden vessel in Act I |
| Sea | Mediterranean environment |
| Lighting | Progressive changes between acts |
| Weather | Storm progression must be coherent |
| Cargo ship | Consistent vessel in Acts V and VI |
| Color grading | Consistent cinematic visual language |

### Weather continuity

Act I: Dark Mediterranean night.

Act II: Increasing storm intensity and rain.

Act III: Pale daylight and quiet open sea.

Act IV: Gathering clouds followed by returning light.

Act V: Foggy sea and distant cargo ship.

Act VI: Natural daylight and warm sunrise.

### Clothing continuity

Ali retains his original clothing throughout the film.

His clothes may become wet, dirty and weathered as the story progresses, but the garment design and colors must remain recognizable.

### Environmental continuity

The film must feel like it takes place in the same Mediterranean journey.

Avoid inconsistent geography, unrealistic changes in the sea, unexplained changes in boat design or abrupt changes in weather.

---

# 6. EXACT 40-FRAME GENERATION

Generate exactly one individual image for each scene.

Use this naming system:

SCENE_01_KEYFRAME.png  
SCENE_02_KEYFRAME.png  
SCENE_03_KEYFRAME.png  

Continue until:

SCENE_40_KEYFRAME.png

Each image must:

- Represent its specific screenplay scene.
- Have the correct characters.
- Use the correct emotional expression.
- Have the appropriate camera angle.
- Have coherent lighting.
- Match the established visual style.
- Be suitable as a Seedance 2.5 image-to-video starting frame.

Do not generate a contact sheet.

Do not combine multiple scenes into one image.

Do not create a storyboard collage.

Do not put scene numbers, captions, subtitles or text inside the images.

---

# 7. SCENE-BY-SCENE PROMPT CONSTRUCTION

For every scene, construct the final image-generation prompt using the following structure:

**A. Scene identity**

Scene number, title and timestamp.

**B. Narrative context**

What happens in the scene and why it matters emotionally.

**C. Character references**

Include ALI_ID and/or GOAT_ID whenever the characters appear.

**D. Environment**

Describe the exact location, weather, water, background and relevant objects.

**E. Camera**

Specify shot size, angle, lens character, framing and depth of field.

**F. Lighting**

Describe the source, direction, intensity and color of light.

**G. Emotion**

Describe the emotional intention without exaggeration.

**H. Visual style**

Apply the global cinematography style.

**I. Negative constraints**

Prevent inconsistent identities, malformed anatomy, duplicate objects, text and visual artifacts.

Each scene must receive a fully written image-generation prompt.

Do not merely write short summaries such as "Ali looks at the sea."

Write professional, detailed prompts suitable for direct use in a high-quality image-generation model.

---

# 8. NEGATIVE PROMPT

Apply these restrictions wherever supported:

- No cartoon aesthetics.
- No illustration.
- No plastic skin.
- No artificial-looking faces.
- No inconsistent facial identity.
- No different clothing.
- No duplicated characters.
- No duplicated animals.
- No extra limbs.
- No malformed hands.
- No distorted goat anatomy.
- No incorrect goat markings.
- No artificial water.
- No floating objects.
- No unexplained objects.
- No inconsistent boat design.
- No oversaturated colors.
- No text.
- No subtitles.
- No logos.
- No watermarks.
- No borders.
- No collages.

---

# 9. PRODUCTION WORKFLOW

Execute this project in controlled production stages.

## STAGE 1 — DOCUMENT ANALYSIS

Read the complete film document.

Extract all 40 scenes.

Build a scene index with:

- Scene number.
- Scene title.
- Timestamp.
- Characters.
- Location.
- Emotional purpose.
- Camera composition.
- Lighting.
- Required visual references.

Do not generate images yet.

## STAGE 2 — CHARACTER REFERENCES

Generate the four canonical reference images.

Review character identity and visual consistency.

Do not proceed until the references are approved.

## STAGE 3 — SCENES 01–10

Generate the first ten images.

Check the continuity of Ali, the goat, the boat and nighttime lighting.

## STAGE 4 — SCENES 11–20

Generate the storm and separation sequence.

Maintain the same characters and establish believable environmental progression.

Avoid graphic depictions of violence.

## STAGE 5 — SCENES 21–30

Generate the open-sea, passage-of-time and emotional-choice sequence.

Prioritize visual storytelling, composition and restrained emotional expression.

## STAGE 6 — SCENES 31–40

Generate the cargo ship, goat chorus and rescue sequence.

Keep the cargo ship visually consistent throughout the final acts.

## STAGE 7 — CONTINUITY AUDIT

Review all 40 images together.

Evaluate:

1. Ali's identity consistency.
2. Goat identity consistency.
3. Clothing consistency.
4. Animal anatomy.
5. Boat and cargo ship continuity.
6. Weather progression.
7. Lighting progression.
8. Cinematic visual quality.
9. Narrative clarity.
10. Suitability for image-to-video animation.

Flag every failed scene.

Regenerate only the failed scene while preserving the established character references and continuity.

---

# 10. QUALITY STANDARD

Use a professional feature-film storyboard standard.

Do not accept an image simply because it looks attractive.

It must also be:

- Correct for the screenplay.
- Consistent with the previous scenes.
- Consistent with the next scenes.
- Cinematically composed.
- Visually realistic.
- Suitable for animation.
- Emotionally meaningful.

Prioritize consistency and storytelling over visual decoration.

The final 40 images should look like they belong to the same six-minute cinematic production, not 40 unrelated AI-generated pictures.

---

# 11. EXECUTION RULES

If the platform supports image generation directly:

Generate the images in the requested stages.

If the platform supports only one image-generation operation at a time:

Generate one image at a time, preserve the approved references and continue sequentially.

If the platform cannot directly generate images:

Produce all 40 complete image prompts in a structured Markdown production document, ready to paste individually into Dreamina.

Never claim that an image has been generated if it has only been described.

Never claim that 40 images have been saved or exported unless the platform confirms that operation.

---

# FINAL OBJECTIVE

Deliver a coherent 40-image cinematic storyboard for SALT & STATIC.

The final result must be suitable for professional AI filmmaking and subsequent Dreamina Seedance 2.5 image-to-video production.

**One film. Two consistent characters. Forty cinematic keyframes. One continuous visual identity.**
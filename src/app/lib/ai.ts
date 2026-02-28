// ============================================================
//  Skintel AI — OpenAI API service
// ============================================================

const OPENAI_MODEL = 'gpt-4o-mini';
const OPENAI_VISION_MODEL = 'gpt-4o-mini';
const MAX_TOKENS = 4000;

export function getApiKey(): string {
  return sessionStorage.getItem('skintel_openai_key') || '';
}

export function saveApiKey(key: string): void {
  sessionStorage.setItem('skintel_openai_key', key);
}

export async function testApiKey(key: string): Promise<boolean> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({ model: OPENAI_MODEL, max_tokens: 5, messages: [{ role: 'user', content: 'Hi' }] }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as any;
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  return true;
}

async function callOpenAI(prompt: string): Promise<string> {
  const key = getApiKey();
  if (!key) throw new Error('No API key configured. Go to ⚙️ Settings.');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as any;
    throw new Error(err.error?.message || `OpenAI error ${res.status}`);
  }
  const data = await res.json() as any;
  return data.choices[0].message.content;
}

async function callOpenAIWithImage(base64Image: string, mediaType: string, textPrompt: string): Promise<string> {
  const key = getApiKey();
  if (!key) throw new Error('No API key configured. Go to ⚙️ Settings.');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify({
      model: OPENAI_VISION_MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${mediaType};base64,${base64Image}` } },
          { type: 'text', text: textPrompt },
        ],
      }],
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as any;
    throw new Error(err.error?.message || `OpenAI Vision error ${res.status}`);
  }
  const data = await res.json() as any;
  return data.choices[0].message.content;
}

export function parseGeminiJSON(text: string): any {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(cleaned); } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Could not parse AI response. Please try again.');
  }
}

export async function lookupProductBarcode(barcode: string): Promise<any> {
  const url = `https://world.openbeautyfacts.org/api/v0/product/${barcode}.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not reach Open Beauty Facts database');
  const data = await res.json() as any;
  if (data.status !== 1) throw new Error('Product not found in database');
  return data.product;
}

export async function analyzeIngredient(ingredientName: string, skinType = ''): Promise<any> {
  const skinContext = skinType ? ` The user has ${skinType} skin.` : '';
  const prompt = `You are a certified cosmetic chemist. Analyze the skincare ingredient "${ingredientName}".${skinContext}
Respond ONLY with valid JSON (no markdown):
{"name":"${ingredientName}","inci":"INCI name","rating":"safe","ewg_score":"1","function":"primary function","benefits":["b1","b2"],"concerns":[],"suitable_for":["all skin types"],"avoid_if":[],"fda_status":"FDA GRAS","verdict":"2-3 sentence verdict."}
rating must be exactly: "safe", "caution", or "avoid"`;
  return parseGeminiJSON(await callOpenAI(prompt));
}

export async function analyzeIngredientList(list: string): Promise<any> {
  const prompt = `You are a certified cosmetic chemist. Analyze EVERY SINGLE ingredient in this list — do not skip any, do not summarize, do not group them. Each ingredient must appear individually in one of the three categories.

Ingredient list to analyze:
${list}

Rules:
- Categorize EVERY ingredient listed above, one by one
- safe = generally safe for most skin types
- caution = may irritate sensitive skin, has concentration limits, or has mixed research
- avoid = known irritant, comedogenic, harmful, or banned in some regions
- Include ALL ingredients, even water (Aqua), preservatives, fragrances, and fillers

Respond ONLY with valid JSON (no markdown, no explanation):
{
  "overall_rating": "safe",
  "summary": "2-3 sentence overall safety assessment of the full formula",
  "total_analyzed": <total number of ingredients you analyzed>,
  "safe": [{"name": "exact ingredient name", "reason": "why it is safe"}],
  "caution": [{"name": "exact ingredient name", "reason": "why caution is needed"}],
  "avoid": [{"name": "exact ingredient name", "reason": "why to avoid"}],
  "top_benefit": "the best ingredient in this list and why",
  "top_concern": "the most concerning ingredient if any, or null"
}
overall_rating must be exactly: "safe", "caution", or "avoid"
IMPORTANT: Every ingredient in the list must appear in exactly one of the three arrays.`;
  return parseGeminiJSON(await callOpenAI(prompt));
}

export async function analyzeSkinWithPhoto(base64: string, mediaType: string, concerns: string[], age: string, climate: string): Promise<any> {
  const cText = concerns.length > 0 ? `The user also reports these concerns: ${concerns.join(', ')}.` : '';
  const prompt = `You are a board-certified dermatologist specializing in Asian and Filipino skin.

CAREFULLY examine this specific facial photo and give a UNIQUE analysis based on what you actually see. Look closely at:
- Skin texture, pores, and surface appearance
- Any visible acne, pimples, blackheads, or breakouts
- Signs of oiliness (shine) or dryness (flakiness, tight look)
- Redness, inflammation, or uneven skin tone
- Dark spots, hyperpigmentation, or discoloration
- Forehead, nose, and cheek zones separately

Patient info: Age ${age}, Climate: ${climate}. ${cText}

Based ONLY on what you actually see in this specific photo, return unique metrics. Do NOT use generic or average numbers.

Return ONLY valid JSON with no markdown:
{
  "skin_type": "oily|dry|combination|sensitive|normal",
  "conditions_detected": ["only conditions actually visible in this photo"],
  "hydration": <0-100 based on visible moisture>,
  "oiliness": <0-100 based on visible shine>,
  "acne_severity": "none|mild|moderate|severe",
  "redness_score": <0-100 based on visible redness>,
  "dark_spots": "none|mild|moderate|severe",
  "texture_score": <0-100 where 100 is very smooth>,
  "pore_visibility": "minimal|moderate|enlarged",
  "summary": "3-4 sentences about what is specifically visible in THIS photo",
  "urgent_concerns": [],
  "recommendations": [{"title": "specific rec", "detail": "based on what was seen"}],
  "ingredients_to_seek": ["ingredients for this specific condition"],
  "ingredients_to_avoid": ["ingredients to avoid for this condition"]
}`;
  return parseGeminiJSON(await callOpenAIWithImage(base64, mediaType, prompt));
}

export async function analyzeSkinTextOnly(concerns: string[], age: string, climate: string): Promise<any> {
  const prompt = `You are a board-certified dermatologist. Self-reported concerns: ${concerns.join(', ') || 'general'}. Age: ${age}. Climate: ${climate}.
Respond ONLY with valid JSON (no markdown):
{"skin_type":"combination","conditions_detected":["condition"],"hydration":45,"oiliness":55,"acne_severity":"mild","redness_score":30,"dark_spots":"none","summary":"Assessment.","urgent_concerns":[],"recommendations":[{"title":"Title","detail":"Detail"}],"ingredients_to_seek":["Niacinamide"],"ingredients_to_avoid":["SLS"]}
skin_type: oily|dry|combination|sensitive|normal; acne_severity/dark_spots: none|mild|moderate|severe; metrics 0-100`;
  return parseGeminiJSON(await callOpenAI(prompt));
}

export async function generateRoutine(skinType: string, concerns: string[], budget: string, climate: string, steps: string): Promise<any> {
  const prompt = `You are a professional esthetician for Filipino/Asian skin in tropical climates.
Skin type: ${skinType}. Concerns: ${concerns.join(', ') || 'general'}. Budget: ${budget}. Climate: ${climate}. Preference: ${steps}.
Respond ONLY with valid JSON (no markdown):
{"profile_summary":"Summary.","morning":[{"step":1,"category":"Cleanser","product_type":"Gentle foam","why":"Removes oil","ingredient_to_look_for":"Ceramides","icon":"🫧"}],"evening":[{"step":1,"category":"First Cleanse","product_type":"Micellar","why":"Removes SPF","ingredient_to_look_for":"Micellar","icon":"🧹"}],"weekly":[{"treatment":"Clay mask","frequency":"2x/week","benefit":"Deep cleanse","icon":"🌿"}],"avoid":["Avoid this and why"],"pro_tips":["Tip 1"],"trism_fairness_note":"Filipino skin note."}`;
  return parseGeminiJSON(await callOpenAI(prompt));
}

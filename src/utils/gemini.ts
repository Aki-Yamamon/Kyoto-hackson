import { Spot } from '../types/travel';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const MODEL = 'gemini-2.5-flash';

function fallbackPrologue(spots: Spot[], startTime: string): string {
  if (!spots.length) return '';
  const names = spots.map((s) => s.name).join('、');
  return `${startTime}に京都駅を発ち、市バスを使わず電車と自分の足だけで${names}を巡る静かな行程です。`;
}

export async function generateTripPrologue(
  spots: Spot[],
  startTime: string
): Promise<string> {
  if (!spots.length) return '';
  if (!API_KEY) return fallbackPrologue(spots, startTime);

  const spotSummary = spots
    .map((s, i) => `${i + 1}. ${s.name}（${s.station}・${s.catchcopy}）`)
    .join('\n');

  const prompt = `あなたは京都の一人旅案内人です。以下の行程で「市バスに乗らず電車と徒歩で巡る静かな一人旅」をする旅人に向けて、旅のしおりの冒頭に添える短い序文を日本語で1〜2文（80文字以内）で書いてください。過剰な敬語や感嘆符は避け、落ち着いた和の情緒ある文体にしてください。

出発時刻: ${startTime} 京都駅発
巡る場所:
${spotSummary}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 160 },
        }),
      }
    );
    if (!res.ok) throw new Error('API Error');
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || fallbackPrologue(spots, startTime);
  } catch {
    return fallbackPrologue(spots, startTime);
  }
}

const FALLBACK_STAMPS = [
  'いい一枚です。空気まで写っています。',
  'お題にぴったり。静かな視点ですね。',
  '構図がいいですね。良い旅の記録になりました。',
];

export async function judgeMissionPhoto(
  spot: Spot,
  file: File
): Promise<string> {
  const fallback =
    FALLBACK_STAMPS[Math.floor(Math.random() * FALLBACK_STAMPS.length)];
  if (!API_KEY) return fallback;

  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        resolve(result.split(',')[1] || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const prompt = `京都の「${spot.name}」で、一人旅の旅人が「${spot.mission}」というお題で撮影した写真です。旅のしおりのスタンプ帳に押す一言コメントを、穏やかで温かいトーンの日本語で1文（35文字以内）で書いてください。`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType: file.type || 'image/jpeg', data: base64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0.7, maxOutputTokens: 100 },
        }),
      }
    );
    if (!res.ok) throw new Error('API Error');
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || fallback;
  } catch {
    return fallback;
  }
}

const TELEGRAM_INVITE_URL = 'https://t.me/+lRrfWfKoDmljMDU0';
const CACHE_TTL_MS = 14_000;

/** @type {{ subText: string; expiresAt: number } | null} */
let telegramCache = null;

export async function getTelegramGroupStats() {
  const now = Date.now();
  if (telegramCache && now < telegramCache.expiresAt) {
    return { subText: telegramCache.subText };
  }

  try {
    const response = await fetch(TELEGRAM_INVITE_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const html = await response.text();
    const extraMatch = html.match(/class="tgme_page_extra"[^>]*>([\s\S]*?)<\/div>/i);
    const ogDescMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);

    const normalizeExtra = (raw) =>
      raw
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const candidateText = extraMatch?.[1]
      ? normalizeExtra(extraMatch[1])
      : ogDescMatch?.[1]
      ? normalizeExtra(ogDescMatch[1])
      : '';

    let subText = telegramCache?.subText || '1 sub';
    if (candidateText) {
      const countMatch = candidateText.match(/^(\d[\d\s,]*)\s*(subscriber|member)/i);
      if (countMatch) {
        const numStr = countMatch[1].replace(/\s+/g, '');
        const numVal = parseInt(numStr.replace(/,/g, ''), 10);
        subText = `${numStr} ${numVal === 1 ? 'sub' : 'subs'}`;
      }
    }

    telegramCache = { subText, expiresAt: now + CACHE_TTL_MS };
    return { subText };
  } catch {
    if (telegramCache) {
      telegramCache = { subText: telegramCache.subText, expiresAt: now + 5_000 };
      return { subText: telegramCache.subText };
    }
    return { subText: '1 sub' };
  }
}

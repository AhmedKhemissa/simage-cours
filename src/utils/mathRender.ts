import katex from 'katex';

export interface MathRenderResult {
  html: string;
  ok: boolean;
}

const MAX_CACHE_ENTRIES = 600;
const renderCache = new Map<string, MathRenderResult>();

function setCache(key: string, value: MathRenderResult): void {
  if (renderCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = renderCache.keys().next().value;
    if (oldestKey !== undefined) {
      renderCache.delete(oldestKey);
    }
  }
  renderCache.set(key, value);
}

/**
 * Rend une expression LaTeX pure (sans délimiteurs $ ou $$) avec KaTeX.
 * Utilise output: 'htmlAndMathml' pour l'accessibilité des lecteurs d'écran.
 */
export function renderLatex(latex: string, displayMode = false): MathRenderResult {
  const trimmed = latex.trim();
  if (!trimmed) {
    return { html: '', ok: true };
  }

  const cacheKey = `${displayMode ? 'D' : 'I'}:${trimmed}`;
  const cached = renderCache.get(cacheKey);
  if (cached) {
    // Rafraîchit la position LRU
    renderCache.delete(cacheKey);
    renderCache.set(cacheKey, cached);
    return cached;
  }

  try {
    const html = katex.renderToString(trimmed, {
      displayMode,
      output: 'htmlAndMathml',
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      errorColor: '#b42318',
    });
    const result: MathRenderResult = { html, ok: true };
    setCache(cacheKey, result);
    return result;
  } catch {
    const fallbackResult: MathRenderResult = { html: '', ok: false };
    setCache(cacheKey, fallbackResult);
    return fallbackResult;
  }
}

/**
 * Utility functions for parsing the game config
 * passed via Telegram's tgWebAppStartParam (base64url encoded JSON).
 *
 * Expected config shape:
 * {
 *   keysSeparator: string,
 *   keys: string[],
 *   successMessage: string,
 *   lang?: "en" | "ru"
 * }
 */

export const CONFIG_API_URL = 'https://card-clicker-config.olegslobodin.workers.dev';

function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) {
    base64 += '=';
  }
  try {
    return decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch {
    return atob(base64);
  }
}

export function base64UrlEncode(str) {
  try {
    const encoded = btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
    return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

/**
 * Reads the encoded param from Telegram's start_param or URL query fallback.
 * If param is a short ID (≤16 chars, not valid base64 JSON), fetches config from worker.
 * Returns { keys, keysSeparator, successMessage, lang, sectors } or null.
 */
export async function parseGameConfig() {
  let encoded = null;

  // Try Telegram WebApp start_param first
  try {
    const tg = window.Telegram?.WebApp;
    if (tg?.initDataUnsafe?.start_param) {
      encoded = tg.initDataUnsafe.start_param;
    }
  } catch {
    // ignore
  }

  // Fallback: check URL query params (for local development)
  if (!encoded) {
    const params = new URLSearchParams(window.location.search);
    encoded = params.get('tgWebAppStartParam') || params.get('config');
  }

  if (!encoded) return null;

  // Try to decode as base64url JSON first
  let config = tryDecodeInline(encoded);

  // If that fails, treat as a short ID and fetch from worker
  if (!config && encoded.length <= 16) {
    try {
      const res = await fetch(`${CONFIG_API_URL}/${encoded}`);
      if (res.ok) {
        config = await res.json();
      }
    } catch {
      // fetch failed
    }
  }

  if (!config || !config.keys || !Array.isArray(config.keys) || !config.keysSeparator) {
    return null;
  }

  // Build sectors: split each key by separator, flatten with key index tracking
  const sectors = [];
  config.keys.forEach((key, keyIndex) => {
    const parts = key.split(config.keysSeparator);
    parts.forEach((part) => {
      sectors.push({ text: part, keyIndex });
    });
  });

  return {
    keys: config.keys,
    keysSeparator: config.keysSeparator,
    successMessage: config.successMessage || 'Congratulations! Here are your keys:',
    lang: config.lang || 'en',
    cardStyle: config.cardStyle || 'fruits',
    customImages: Array.isArray(config.customImages) ? config.customImages : [],
    sectors,
    startParam: encoded,
  };
}

function tryDecodeInline(encoded) {
  try {
    const json = base64UrlDecode(encoded);
    const config = JSON.parse(json);
    if (config.keys && Array.isArray(config.keys) && config.keysSeparator) {
      return config;
    }
  } catch {
    // not valid base64url JSON
  }
  return null;
}

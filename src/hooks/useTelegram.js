import { useEffect, useCallback, useRef } from 'react';

/**
 * Hook to manage Telegram WebApp integrations:
 * - MainButton (native bottom button)
 * - CloudStorage (score persistence)
 * - switchInlineQuery (result sharing)
 *
 * Gracefully no-ops when Telegram is not available.
 */
export function useTelegram() {
  const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : null;
  const mainBtnCallbackRef = useRef(null);

  // Check if CloudStorage is actually supported (requires version >= 6.9)
  const hasCloudStorage = Boolean(
    tg?.CloudStorage && tg.version && parseFloat(tg.version) >= 6.9
  );

  // localStorage helper
  const readLocal = (key) => {
    try {
      const raw = localStorage.getItem(`mp_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  // Main Button management
  const showMainButton = useCallback((text, callback) => {
    if (!tg?.MainButton) return;
    // Remove previous handler
    if (mainBtnCallbackRef.current) {
      tg.MainButton.offClick(mainBtnCallbackRef.current);
    }
    mainBtnCallbackRef.current = callback;
    tg.MainButton.setText(text);
    tg.MainButton.onClick(callback);
    tg.MainButton.show();
  }, [tg]);

  const hideMainButton = useCallback(() => {
    if (!tg?.MainButton) return;
    if (mainBtnCallbackRef.current) {
      tg.MainButton.offClick(mainBtnCallbackRef.current);
      mainBtnCallbackRef.current = null;
    }
    tg.MainButton.hide();
  }, [tg]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (tg?.MainButton && mainBtnCallbackRef.current) {
        tg.MainButton.offClick(mainBtnCallbackRef.current);
        tg.MainButton.hide();
      }
    };
  }, [tg]);

  // Cloud Storage (with localStorage fallback)
  const saveScore = useCallback((key, data) => {
    const json = JSON.stringify(data);
    if (hasCloudStorage) {
      try {
        tg.CloudStorage.setItem(key, json);
      } catch {}
    }
    // Always save to localStorage as fallback
    try {
      localStorage.setItem(`mp_${key}`, json);
    } catch {}
  }, [tg, hasCloudStorage]);

  const loadScore = useCallback((key) => {
    return new Promise((resolve) => {
      if (hasCloudStorage) {
        try {
          tg.CloudStorage.getItem(key, (err, value) => {
            if (err || !value) {
              resolve(readLocal(key));
            } else {
              try {
                resolve(JSON.parse(value));
              } catch {
                resolve(readLocal(key));
              }
            }
          });
          return;
        } catch {}
      }
      resolve(readLocal(key));
    });
  }, [tg, hasCloudStorage]);

  // Share via forwarding link or inline query
  const canShare = Boolean(
    tg?.switchInlineQuery && tg.version && parseFloat(tg.version) >= 6.2
  );

  const challengeFriends = useCallback((text, url) => {
    if (canShare) {
      try {
        tg.switchInlineQuery(text, ['users', 'groups']);
        return true;
      } catch {}
    }
    // Fallback: share via Telegram share URL with game link
    const message = url ? text + '\n' + url : text;
    const shareUrl = `https://t.me/share/url?text=${encodeURIComponent(message)}`;
    try {
      tg?.openTelegramLink?.(shareUrl);
    } catch {
      window.open(shareUrl, '_blank');
    }
    return true;
  }, [tg, canShare]);

  return {
    tg,
    showMainButton,
    hideMainButton,
    saveScore,
    loadScore,
    challengeFriends,
    canShare,
  };
}

/**
 * Level generation for the Match Pairs game.
 * Supports emoji packs and custom image URLs.
 */

export const EMOJI_PACKS = {
  fruits: ['🍎', '🍊', '🍋', '🍇', '🍓', '🫐', '🥝', '🍑', '🍒', '🥭', '🍍', '🥥', '🍌', '🍉', '🫒', '🍈'],
  animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🦄'],
  sports: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🥊', '🏋️', '🚴', '🏊', '⛷️', '🏄'],
  food: ['🍕', '🍔', '🌭', '🌮', '🍟', '🍿', '🧁', '🍩', '🎂', '🍰', '🧀', '🥐', '🍪', '🍫', '🥨', '🧇'],
  nature: ['🌸', '🌺', '🌻', '🌹', '🌷', '🍀', '🌿', '🌵', '🌴', '🍄', '🌙', '⭐', '🌈', '🔥', '❄️', '🌊'],
  travel: ['🚗', '🚕', '🚌', '🏎️', '🚓', '🚑', '🚒', '🚜', '🏍️', '🛵', '🚲', '✈️', '🚀', '🛸', '⛵', '🚁'],
  symbols: ['⭐', '💎', '🔔', '🎵', '💡', '🎯', '🏆', '💰', '🔑', '🎁', '🧩', '♟️', '🎲', '🃏', '🪄', '✨'],
};

export const PACK_NAMES = Object.keys(EMOJI_PACKS);

// Difficulty parameters
const MIN_PAIRS = 4;
export const MAX_PAIRS = 8;
const BASE_TIME = 60;
const TIME_STEP = -3;
const MIN_TIME = 30;
const BASE_ATTEMPTS = 10;

/**
 * Generates an array of level configs for the given number of levels.
 * @param {number} count - Number of levels
 * @param {object} options - { cardStyle: 'fruits'|'animals'|...|'custom', customImages: string[] }
 */
export function generateLevels(count, options = {}) {
  if (count <= 0) return [];

  const { cardStyle = 'fruits', customImages = [] } = options;
  const isCustom = cardStyle === 'custom' && customImages.length > 0;
  const emojiPool = isCustom ? customImages : (EMOJI_PACKS[cardStyle] || EMOJI_PACKS.fruits);

  return Array.from({ length: count }, (_, i) => {
    const progress = count === 1 ? 0 : i / (count - 1);
    const pairs = Math.min(
      Math.round(MIN_PAIRS + progress * (MAX_PAIRS - MIN_PAIRS)),
      Math.floor(emojiPool.length) // can't exceed available items
    );
    const timeLimit = Math.max(MIN_TIME, BASE_TIME + i * TIME_STEP);
    const maxAttempts = BASE_ATTEMPTS + Math.round(progress * 5);
    const columns = pairs <= 5 ? 4 : 4;

    return {
      id: i + 1,
      name: `Level ${i + 1}`,
      pairs,
      timeLimit,
      maxAttempts,
      columns,
      emojis: emojiPool.slice(0, pairs),
      isCustomImages: isCustom,
    };
  });
}

export const FLIP_DELAY_MS = 800;
export const MATCH_ANIMATION_MS = 500;

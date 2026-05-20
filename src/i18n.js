const translations = {
  en: {
    // Start screen
    startTitle: 'Card Clicker',
    startDescription: 'Flip cards to find matching pairs! Complete all levels to reveal your secret key.',
    startRuleTime: '⏱ Limited time per level',
    startRuleAttempts: '❤️ Limited attempts',
    startRuleKey: '🔑 Secret key revealed on completion',
    startButton: 'Start Game',
    startNoConfig: '⚠️ No game config found. Please open this app via the Telegram bot link.',
    startOrCreate: 'or',
    startCreateGame: '🎮 Create your own game',
    startBestScore: (score) => `Best: ${score}pts`,

    // Game header
    levelLabel: (current, total) => `Level ${current}/${total}`,
    comboLabel: (n) => `${n}x Combo!`,

    // Level complete
    levelCompleteTitle: (current, total) => `Level ${current}/${total} Complete!`,
    levelCompleteSubtitle: "You've earned a piece of the secret key:",
    nextLevel: 'Next Level →',
    seeFullKey: 'See Full Key',
    scoreLabel: (score) => `Score: ${score}`,
    starsLabel: (stars) => '⭐'.repeat(stars) + '☆'.repeat(3 - stars),

    // Game over
    gameOverTitle: 'Game Over',
    gameOverTime: 'Time ran out!',
    gameOverAttempts: 'No attempts left!',
    gameOverLevel: (level) => `Level ${level}`,
    tryAgain: 'Restart Level',
    mainMenu: 'Main Menu',

    // Give up
    giveUpButton: '✕',
    giveUpTitle: 'Give up?',
    giveUpMessage: 'Current level progress will not be saved.',
    giveUpConfirm: 'Yes, quit',
    giveUpCancel: 'Cancel',

    // Continue
    continueGame: '▶️ Continue',

    // Final screen
    congratulations: 'Congratulations!',
    playAgain: 'Play Again',
    copyButton: '📋 Copy',
    copiedButton: '✓ Copied!',
    keyLabel: (idx) => `Key ${idx}`,
    totalScore: (score) => `Total Score: ${score}`,
    challengeText: (score) => `\u{1F3C6} I scored ${score} pts in Card Clicker! Can you beat me?`,
    challengeFriends: '🏆 Challenge Friends',

    // Editor
    editorTitle: 'Create Your Game',
    editorDescription: 'Configure your game, then copy or share the link.',
    editorJsonLabel: 'Game Config (JSON):',
    editorLinkLabel: 'Your game link:',
    editorGenerating: 'Generating link...',
    editorCopyLink: '📋 Copy Link',
    editorCopiedLink: '✓ Copied!',
    editorShareLink: '📤 Share Link',
    editorInvalidJson: '⚠️ Invalid JSON',
    editorBack: '← Back',
    editorBaseUrl: 'Base URL:',
    editorTabForm: 'Form',
    editorTabJson: 'JSON',
    editorTabPreview: 'Preview',
    editorKeys: 'Keys (one per line):',
    editorSeparator: 'Key separator:',
    editorLevelsHint: (n) => `Game will have ${n} level${n === 1 ? '' : 's'}`,
    editorMessage: 'Success message:',
    editorLang: 'Language:',
    editorCardStyle: 'Card style:',
    editorCustomImages: 'Image URLs (one per line):',
    editorImagesCount: (n, max) => `${n} / ${max} images loaded`,
    editorPreviewHint: 'Preview of card grid:',

    // Emoji pack names
    packFruits: '🍎 Fruits',
    packAnimals: '🐶 Animals',
    packSports: '⚽ Sports',
    packFood: '🍕 Food',
    packNature: '🌸 Nature',
    packTravel: '🚗 Travel',
    packSymbols: '⭐ Symbols',
    packCustom: '🖼️ Custom Images',
  },
  ru: {
    // Start screen
    startTitle: 'Найди пару',
    startDescription: 'Переворачивай карточки и ищи пары! Пройди все уровни, чтобы получить секретный ключ.',
    startRuleTime: '⏱ Ограниченное время на уровень',
    startRuleAttempts: '❤️ Ограниченное число попыток',
    startRuleKey: '🔑 Секретный ключ откроется при прохождении',
    startButton: 'Начать игру',
    startNoConfig: '⚠️ Конфигурация не найдена. Откройте приложение через ссылку Telegram-бота.',
    startOrCreate: 'или',
    startCreateGame: '🎮 Создать свою игру',
    startBestScore: (score) => `Лучший: ${score}очк.`,

    // Game header
    levelLabel: (current, total) => `Уровень ${current}/${total}`,
    comboLabel: (n) => `${n}x Комбо!`,

    // Level complete
    levelCompleteTitle: (current, total) => `Уровень ${current}/${total} пройден!`,
    levelCompleteSubtitle: 'Вы получили часть секретного ключа:',
    nextLevel: 'Следующий уровень →',
    seeFullKey: 'Показать ключ',
    scoreLabel: (score) => `Очки: ${score}`,
    starsLabel: (stars) => '⭐'.repeat(stars) + '☆'.repeat(3 - stars),

    // Game over
    gameOverTitle: 'Игра окончена',
    gameOverTime: 'Время вышло!',
    gameOverAttempts: 'Попытки закончились!',
    gameOverLevel: (level) => `Уровень ${level}`,
    tryAgain: 'Начать уровень заново',
    mainMenu: 'Главное меню',

    // Give up
    giveUpButton: '✕',
    giveUpTitle: 'Сдаться?',
    giveUpMessage: 'Прогресс текущего уровня не сохранится.',
    giveUpConfirm: 'Да, выйти',
    giveUpCancel: 'Отмена',

    // Continue
    continueGame: '▶️ Продолжить',

    // Final screen
    congratulations: 'Поздравляем!',
    playAgain: 'Играть снова',
    copyButton: '📋 Копировать',
    copiedButton: '✓ Скопировано!',
    keyLabel: (idx) => `Ключ ${idx}`,
    totalScore: (score) => `Итого очков: ${score}`,
    challengeText: (score) => `🏆 Мой счёт ${score} очков в Card Clicker! Сможешь побить?`,
    challengeFriends: '🏆 Бросить вызов друзьям',

    // Editor
    editorTitle: 'Создать свою игру',
    editorDescription: 'Настройте игру, затем скопируйте или поделитесь ссылкой.',
    editorJsonLabel: 'Конфигурация (JSON):',
    editorLinkLabel: 'Ссылка на игру:',
    editorGenerating: 'Генерация ссылки...',
    editorCopyLink: '📋 Копировать ссылку',
    editorCopiedLink: '✓ Скопировано!',
    editorShareLink: '📤 Поделиться',
    editorInvalidJson: '⚠️ Невалидный JSON',
    editorBack: '← Назад',
    editorBaseUrl: 'Базовый URL:',
    editorTabForm: 'Форма',
    editorTabJson: 'JSON',
    editorTabPreview: 'Предпросмотр',
    editorKeys: 'Ключи (по одному в строке):',
    editorSeparator: 'Разделитель:',
    editorLevelsHint: (n) => `В игре будет ${n} уровн${n === 1 ? 'ь' : (n < 5 ? 'я' : 'ей')}`,
    editorMessage: 'Сообщение при победе:',
    editorLang: 'Язык:',
    editorCardStyle: 'Стиль карточек:',
    editorCustomImages: 'URL изображений (по одному):',
    editorImagesCount: (n, max) => `${n} / ${max} изображений загружено`,
    editorPreviewHint: 'Предпросмотр сетки:',

    // Emoji pack names
    packFruits: '🍎 Фрукты',
    packAnimals: '🐶 Животные',
    packSports: '⚽ Спорт',
    packFood: '🍕 Еда',
    packNature: '🌸 Природа',
    packTravel: '🚗 Транспорт',
    packSymbols: '⭐ Символы',
    packCustom: '🖼️ Свои картинки',
  },
};

let currentLang = 'en';

export function setLanguage(lang) {
  currentLang = translations[lang] ? lang : 'en';
}

export function getLanguage() {
  return currentLang;
}

export function t(key, ...args) {
  const value = translations[currentLang]?.[key] ?? translations.en[key] ?? key;
  if (typeof value === 'function') return value(...args);
  return value;
}

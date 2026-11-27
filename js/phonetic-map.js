// Complete Urdu Phonetic Layout mapping (standard Pak Urdu Installer mapping)
// Maps English physical keys to Urdu characters (Normal and Shift)

const PHONETIC_MAP = {
    // Top Row (Numbers & Symbols)
    '`': { normal: '`', shift: '~', code: 'Backquote' },
    '1': { normal: '۱', shift: '!', code: 'Digit1' },
    '2': { normal: '۲', shift: '@', code: 'Digit2' },
    '3': { normal: '۳', shift: '#', code: 'Digit3' },
    '4': { normal: '۴', shift: '$', code: 'Digit4' },
    '5': { normal: '۵', shift: '٪', code: 'Digit5' },
    '6': { normal: '۶', shift: '^', code: 'Digit6' },
    '7': { normal: '۷', shift: '&', code: 'Digit7' },
    '8': { normal: '۸', shift: '*', code: 'Digit8' },
    '9': { normal: '۹', shift: '(', code: 'Digit9' },
    '0': { normal: '۰', shift: ')', code: 'Digit0' },
    '-': { normal: '-', shift: '_', code: 'Minus' },
    '=': { normal: '=', shift: '+', code: 'Equal' },

    // QWERTY Row
    'q': { normal: 'ق', shift: 'ْ', name: 'قاف', code: 'KeyQ', finger: 'l-pinky' }, // Sukun
    'w': { normal: 'و', shift: 'ّ', name: 'واؤ', code: 'KeyW', finger: 'l-ring' },  // Tashdeed
    'e': { normal: 'ع', shift: 'ٰ', name: 'عین', code: 'KeyE', finger: 'l-middle' }, // Khari Zabar
    'r': { normal: 'ر', shift: 'ڑ', name: 'رے', code: 'KeyR', finger: 'l-index' },
    't': { normal: 'ت', shift: 'ٹ', name: 'تے', code: 'KeyT', finger: 'l-index' },
    'y': { normal: 'ے', shift: 'ئے', name: 'بڑی یے', code: 'KeyY', finger: 'r-index' },
    'u': { normal: 'ء', shift: 'ئ', name: 'ہمزہ', code: 'KeyU', finger: 'r-index' },
    'i': { normal: 'ی', shift: 'ي', name: 'چھوٹی یے', code: 'KeyI', finger: 'r-middle' },
    'o': { normal: 'ہ', shift: 'ۃ', name: ' گول ہے', code: 'KeyO', finger: 'r-ring' },
    'p': { normal: 'پ', shift: 'ُ', name: 'پے', code: 'KeyP', finger: 'r-pinky' }, // Pesh
    '[': { normal: ']', shift: '}', code: 'BracketLeft', finger: 'r-pinky' },
    ']': { normal: '[', shift: '{', code: 'BracketRight', finger: 'r-pinky' },
    '\\': { normal: '\\', shift: '|', code: 'Backslash', finger: 'r-pinky' },

    // Home Row (ASDF)
    'a': { normal: 'ا', shift: 'آ', name: 'الف', code: 'KeyA', finger: 'l-pinky' },
    's': { normal: 'س', shift: 'ص', name: 'سین', code: 'KeyS', finger: 'l-ring' },
    'd': { normal: 'د', shift: 'ڈ', name: 'دال', code: 'KeyD', finger: 'l-middle' },
    'f': { normal: 'ف', shift: 'ؒ', name: 'فے', code: 'KeyF', finger: 'l-index' },
    'g': { normal: 'گ', shift: 'غ', name: 'گاف', code: 'KeyG', finger: 'l-index' },
    'h': { normal: 'ھ', shift: 'ح', name: 'دو چشمی ہے', code: 'KeyH', finger: 'r-index' },
    'j': { normal: 'ج', shift: 'ض', name: 'جیم', code: 'KeyJ', finger: 'r-index' },
    'k': { normal: 'ک', shift: 'خ', name: 'کاف', code: 'KeyK', finger: 'r-middle' },
    'l': { normal: 'ل', shift: 'اً', name: 'لام', code: 'KeyL', finger: 'r-ring' },
    ';': { normal: '؛', shift: ':', code: 'Semicolon', finger: 'r-pinky' },
    "'": { normal: '’', shift: '”', code: 'Quote', finger: 'r-pinky' },

    // Bottom Row (ZXCV)
    'z': { normal: 'ز', shift: 'ذ', name: 'زے', code: 'KeyZ', finger: 'l-pinky' },
    'x': { normal: 'ش', shift: 'ژ', name: 'شین', code: 'KeyX', finger: 'l-ring' },
    'c': { normal: 'چ', shift: 'ث', name: 'چے', code: 'KeyC', finger: 'l-middle' },
    'v': { normal: 'ط', shift: 'ظ', name: 'طوئے', code: 'KeyV', finger: 'l-index' },
    'b': { normal: 'ب', shift: 'ؓ', name: 'بے', code: 'KeyB', finger: 'l-index' },
    'n': { normal: 'ن', shift: 'ں', name: 'نون', code: 'KeyN', finger: 'r-index' },
    'm': { normal: 'م', shift: 'ؔ', name: 'میم', code: 'KeyM', finger: 'r-index' },
    ',': { normal: '،', shift: 'ِ', code: 'Comma', finger: 'r-middle' }, // Zair
    '.': { normal: '۔', shift: 'َ', code: 'Period', finger: 'r-ring' }, // Zabar
    '/': { normal: '/', shift: '؟', code: 'Slash', finger: 'r-pinky' },

    // Space
    ' ': { normal: ' ', shift: ' ', name: 'سپیس', code: 'Space', finger: 'thumb' }
};

// Reverse maps:
// 1. URDU_TO_KEY: Given an Urdu character, find the physical key and whether Shift is needed
// 2. CODE_TO_PHONETIC: Given KeyboardEvent.code, find normal/shift characters reliably
const URDU_TO_KEY = {};
const CODE_TO_PHONETIC = {};
Object.entries(PHONETIC_MAP).forEach(([char, info]) => {
    if (info.code) {
        CODE_TO_PHONETIC[info.code] = info;
    }
    if (info.normal) {
        URDU_TO_KEY[info.normal] = { code: info.code, shift: false, finger: info.finger, base: char };
    }
    if (info.shift && info.shift !== info.normal) {
        URDU_TO_KEY[info.shift] = { code: info.code, shift: true, finger: info.finger, base: char };
    }
});

// Finger labels in Urdu and English
const FINGER_INFO = {
    'l-pinky': { urdu: 'بائیں ہاتھ کی چھنگلی (سب سے چھوٹی انگلی)', en: 'Left Pinky', color: 'bg-rose-500' },
    'l-ring': { urdu: 'بائیں ہاتھ کی تیسری انگلی', en: 'Left Ring Finger', color: 'bg-amber-500' },
    'l-middle': { urdu: 'بائیں ہاتھ کی درمیانی انگلی', en: 'Left Middle Finger', color: 'bg-emerald-500' },
    'l-index': { urdu: 'بائیں ہاتھ کی شہادت کی انگلی', en: 'Left Index Finger', color: 'bg-blue-500' },
    'r-index': { urdu: 'دائیں ہاتھ کی شہادت کی انگلی', en: 'Right Index Finger', color: 'bg-blue-500' },
    'r-middle': { urdu: 'دائیں ہاتھ کی درمیانی انگلی', en: 'Right Middle Finger', color: 'bg-emerald-500' },
    'r-ring': { urdu: 'دائیں ہاتھ کی تیسری انگلی', en: 'Right Ring Finger', color: 'bg-amber-500' },
    'r-pinky': { urdu: 'دائیں ہاتھ کی چھوٹی انگلی', en: 'Right Pinky', color: 'bg-rose-500' },
    'thumb': { urdu: 'انگوٹھا (سپیس بار کے لیے)', en: 'Thumb', color: 'bg-purple-500' }
};

window.PhoneticData = {
    PHONETIC_MAP,
    URDU_TO_KEY,
    CODE_TO_PHONETIC,
    FINGER_INFO
};

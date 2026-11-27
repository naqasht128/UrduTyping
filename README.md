# اردو ٹائپنگ کلب (Urdu Typing Club) 🇵🇰

A modern, TypingClub-inspired interactive Urdu touch-typing platform built specifically for Urdu learners in Pakistan.

---

## 🌟 خصوصیات (Key Features)

1. **Right-to-Left (RTL) & خوبصورت خطِ نستعلیق (Nastaliq Typography)**:
   * Optimized for Urdu typography using *Jameel Noori Nastaleeq* and *Noto Nastaliq Urdu*.
2. **اردو فونیٹک کی بورڈ (Urdu Phonetic Keyboard Mapping)**:
   * Maps standard QWERTY English keys to Urdu (e.g. `a` = `ا`, `b` = `ب`, `p` = `پ`, `t` = `ت`, `m` = `م`).
   * **No OS installation required!** You can type directly in the browser even without installing an Urdu keyboard on Windows.
3. **TypingClub-Style 3-Step Lesson Sequence**:
   * **مرحلہ ۱ (Intro/Video Guide)**: Explains the finger placement and keys to be practiced.
   * **مرحلہ ۲ (Interactive Typing Player)**: Live caret, character highlighting, and error sounds.
   * **مرحلہ ۳ (Scorecard & Stars)**: Real-time WPM (الفاظ فی منٹ), Accuracy (درستگی), and star ratings (★ ★ ★ ★ ★).
4. **لائیو ورچوئل کی بورڈ (Live Visual Keyboard with Finger Guide)**:
   * Color-coded finger zones:
     * 🔴 Little Finger (چھنگلی)
     * 🟡 Ring Finger (تیسری انگلی)
     * 🟢 Middle Finger (درمیانی انگلی)
     * 🔵 Index Finger (شہادت کی انگلی)
     * 🟣 Thumbs for Spacebar (انگوٹھا)
5. **صوتی اثرات (Web Audio Synthesizer)**:
   * Mechanical key clicks on correct keystroke.
   * Subtle alert on mistake.
   * Cheerful success chime on level completion.

---

## 🚀 چلانے کا طریقہ (How to Run)

The project is hosted in `D:\Projects\UrduTyping`.

### طریقہ ۱: ڈائریکٹ براؤزر میں کھولیں
- `D:\Projects\UrduTyping\index.html` فائل پر ڈبل کلک کریں اور کسی بھی براؤزر (Chrome, Edge, Firefox) میں کھولیں۔

### طریقہ ۲: لوکل سرور کے ذریعے (Local Server)
```bash
cd D:\Projects\UrduTyping
python -m http.server 3000
```
پھر براؤزر میں کھولیں: [http://localhost:3000](http://localhost:3000)

---

## 📂 پراجیکٹ کا ڈھانچہ (Project Structure)
```
D:\Projects\UrduTyping\
├── index.html            # بنیادی ڈھانچہ، ٹائپنگ سکرین اور موڈلز
├── css\
│   └── styles.css        # نستعلیق فونٹس اور کی بورڈ اینیمیشنز
├── js\
│   ├── app.js            # گیم انجن، اسکور کا حساب، کی سٹروک ایونٹس
│   ├── lessons.js        # اسباق کا نصاب (مرحلہ وار پریکٹس)
│   ├── phonetic-map.js   # اردو فونیٹک کی بورڈ میپنگ
│   └── sound.js          # آڈیو ایفیکٹس (Web Audio API)
└── README.md
```

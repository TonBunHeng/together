## 📁 រចនាសម្ព័ន្ធ Folders & Files ក្នុង `src/` (Project Structure)

```
src/
├── components/                 # React UI Components ទាំងអស់
│   ├── Preloader.jsx           # ផ្កាឈូក & រាប់លេខខ្មែរ ០-១០០%
│   ├── EnvelopeGate.jsx        # ស្រោមសំបុត្រ 3D, ត្រាក្រមួន, ចលនាបើក
│   ├── Hud.jsx                 # Top bar: Monogram, ប្តូរភាសា, ប៊ូតុងភ្លេង
│   ├── HeroCover.jsx           # Cover ពេញអេក្រង់, Embers Canvas, Lockup មាស
│   ├── InvitationWords.jsx     # លិខិតគោរពអញ្ជើញ, រូប arch, ឪពុកម្តាយទាំងសងខាង
│   ├── Couple.jsx              # កូនកំលោះ & កូនក្រមុំ, ស៊ុម scallop, មេអំបៅ
│   ├── Countdown.jsx           # នាឡិការាប់ថយក្រោយជាលេខខ្មែរ + Marquee
│   ├── Programme.jsx           # កម្មវិធីមង្គលការ (Timeline ជាមួយ Icon ភ្លឺ)
│   ├── Film.jsx               # វីដេអូមុនថ្ងៃមង្គល (Loop ខ្លី, ចុចដើម្បីមើលពេញជាមួយសំឡេង)
│   ├── Pond.jsx                # រូបភាពពេញអេក្រង់ ប៉ះដើម្បីផ្ញើបេះដូង
│   ├── Gallery.jsx             # វិចិត្រសាលរូបថត Masonry Grid
│   ├── Venue.jsx               # ទីតាំង, ផែនទី Google Maps, Save to Calendar (.ics)
│   ├── Gift.jsx                # ចំណងដៃ KHQR & ABA PAY
│   ├── Wishes.jsx              # ប្រអប់ពាក្យជូនពរ (ផ្ញើទៅ Telegram តាម api/wish.js)
│   ├── Kids.jsx                # តុក្កតាគូស្នេហ៍គ្រវីដៃ លើប្រអប់ពាក្យជូនពរ (សំពះពេលផ្ញើរួច)
│   ├── Finale.jsx              # ទៀនភ្លឺ, ពាក្យអរគុណ, ចែករំលែក Telegram/FB/Messenger
│   ├── Ornaments.jsx          # បេះដូងមកុដ, ស៊ុម arch, ផ្កាកុលាប (ពីធៀបការ)
│   ├── Lightbox.jsx            # Viewer មើលរូបថតធំពេញអេក្រង់ (Swipe & Keyboard)
│   ├── CustomCursor.jsx        # Mouse cursor មានពន្លឺ និង label ("ចុចបើក", "ប៉ះទឹក")
│   └── FloatingControls.jsx    # Toast, VineProgress bar, RsvpPill
│
├── data/                       # ឯកសារទិន្នន័យ (ងាយស្រួលកែប្រែ)
│   ├── wedding.js              # ព័ត៌មានគូស្នេហ៍, ឪពុកម្តាយ, ថ្ងៃខែ, ទីតាំង, កម្មវិធី, កុងធនាគារ
│   ├── pictures.js             # ទីតាំងរូបភាព និងវីដេអូតាមផ្នែកនីមួយៗ
│   └── i18n.js                 # វចនានុក្រមភាសាខ្មែរ & អង់គ្លេស, លេខខ្មែរ, Format កាលបរិច្ឆេទ
│
├── utils/                      # Utilities & Assets
│   ├── audio.js                # Web Audio API (សំឡេងក្រដាស, ជួង, តំណក់ទឹក, Synthesizer)
│   ├── canvasEffects.js        # ភាគល្អិត Ember particles & រលកទឹក Pond ripples
│   ├── svgs.jsx                # បណ្តុំរូប SVG (Crest, Corner, WaxSeal, Butterfly, Divider)
│   └── icons.jsx               # Icons បណ្តាញសង្គម (Telegram, Messenger, Facebook, Link)
│
├── App.jsx                     # Root Component សម្របសម្រួល State និង Sections
├── main.jsx                    # Entry point ភ្ជាប់ទៅកាន់ #root
└── styles/                     # globals.css (Layout) + theme.css (ពណ៌ និង Style ធៀបការ)
```

## 🚀 របៀប Run លើកុំព្យូទ័រ (Commands)

```bash
# ចាប់ផ្តើម Local Dev Server
npm run dev

# Build សម្រាប់ Production
npm run build
```

## 💌 ភ្ជាប់ពាក្យជូនពរទៅ Telegram

1. ក្នុង Telegram បើក **@BotFather** → `/newbot` → ដាក់ឈ្មោះ និង username → ចម្លង **token**។
2. ផ្ញើសារ `/start` ទៅ bot (ឬបន្ថែម bot ទៅក្នុង group រួចផ្ញើ `/start` ក្នុង group)។
3. បើក `https://api.telegram.org/bot<TOKEN>/getUpdates` → ចម្លងលេខ `"chat":{"id": …}` (លេខ group ផ្តើមដោយ `-`)។
4. ចម្លង `.env.example` ទៅជា `.env.local` រួចបំពេញ `TELEGRAM_BOT_TOKEN` និង `TELEGRAM_CHAT_ID`។
5. លើ Vercel៖ **Project → Settings → Environment Variables** → បន្ថែមតម្លៃទាំងពីរ → **Redeploy**។

⚠️ កុំដាក់ token ក្នុង code ឬ GitHub។

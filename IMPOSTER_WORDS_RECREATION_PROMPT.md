# Imposter Words — Full Recreation Prompt

Use this prompt verbatim with Replit Agent to recreate the exact game from scratch.

---

## PROMPT

Build a mobile party word game called **"Imposter Words"** using **Expo + React Native** inside a Replit pnpm monorepo. The game is inspired by Among Us but played with words. Here is every detail of what to build.

---

## CONCEPT

One player secretly gets a different word from everyone else — they are the Imposter. All players give clues about their word without saying it directly. Then everyone votes on who they think the Imposter is. The Imposter wins by blending in; the crew wins by catching them.

**Critical mechanic:** The Imposter does NOT know they are the Imposter. They just receive a slightly different but related word (the decoy). They must figure out from context that they might be the odd one out. This makes the social deduction natural and tension-filled.

---

## TECH STACK

- Expo with expo-router (file-based routing)
- React Native (no web-only components)
- TypeScript throughout
- `@expo-google-fonts/inter` — fonts: Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold
- `expo-haptics` — haptic feedback on all interactions
- `@react-native-async-storage/async-storage` — persist player scores between sessions
- `react-native-safe-area-context` — safe area insets
- `expo-splash-screen` — splash screen control
- `react-native-gesture-handler` — GestureHandlerRootView wrapper
- `react-native-keyboard-controller` — KeyboardProvider wrapper
- `@tanstack/react-query` — QueryClientProvider wrapper (not actively used but in the root layout)
- `@expo/vector-icons` Feather icon set — used for ALL icons throughout the app
- No backend. No external APIs. Everything lives in AsyncStorage.

---

## COLOUR SYSTEM

All colours are defined in `constants/colors.ts` as a single object. The app is **always dark**. There is no light mode. The `useColors()` hook reads from `colors.light` regardless of device scheme (because the "light" key contains the dark-themed values — the naming is just scaffold convention).

```ts
const colors = {
  light: {
    background: "#121212",       // near-black page background
    foreground: "#F1F5F9",       // primary text (near white)
    card: "#1E1E1E",             // card/surface background
    cardForeground: "#F1F5F9",
    primary: "#4ADE80",          // neon green — main accent, buttons, highlights
    primaryForeground: "#0a0a0a",// text on primary buttons (black on green)
    secondary: "#2A2A2A",        // subtle background for inactive chips, rows
    secondaryForeground: "#A1A1AA",
    muted: "#2A2A2A",
    mutedForeground: "#71717A",  // grey for labels, hints, secondary text
    accent: "#FACC15",           // yellow — used for leaderboard, round badges, reveal button
    accentForeground: "#0a0a0a",
    destructive: "#EF4444",      // red — used for trash/reset icon
    destructiveForeground: "#ffffff",
    border: "#2A2A2A",
    input: "#2A2A2A",
    imposter: "#EF4444",         // red — used for imposter reveals, decoy word, imposter escape
    player: "#4ADE80",
    theme1: "#818CF8",           // indigo (unused in UI, available)
    theme2: "#FB923C",           // orange (unused in UI, available)
    theme3: "#34D399",           // teal (unused in UI, available)
  },
  radius: 16,
};
```

---

## TYPOGRAPHY

All text uses the Inter font family loaded via `@expo-google-fonts/inter`. Never use system fonts. Weights used:
- `Inter_400Regular` — body text, hints, subtitles, placeholder text
- `Inter_500Medium` — player names, chip text, secondary labels
- `Inter_600SemiBold` — section headers, badge text, sub-headings, voted labels
- `Inter_700Bold` — page titles, scores, word reveals, button text, stat values

---

## FILE STRUCTURE

```
artifacts/mobile/
  app/
    _layout.tsx               ← Root layout with all providers
    (tabs)/
      _layout.tsx             ← Tab bar (single tab: Home)
      index.tsx               ← Home screen
    (game)/
      _layout.tsx             ← Game stack layout (headerShown: false)
      setup.tsx               ← Player setup and theme selection
      reveal.tsx              ← Per-player private word reveal
      vote.tsx                ← Voting + results
    leaderboard.tsx           ← Persistent leaderboard
  components/
    Confetti.tsx              ← Pure Animated API confetti (60 particles)
    ErrorBoundary.tsx         ← Simple error boundary wrapper
  context/
    GameContext.tsx           ← All game state and logic
  data/
    wordPairs.ts              ← 225 Indian-themed word pairs
  constants/
    colors.ts                 ← Design tokens
  hooks/
    useColors.ts              ← Returns colors.light from constants
  assets/
    images/
      icon.png                ← App icon (an Among Us-style green character with a mask)
```

---

## ROOT LAYOUT (`app/_layout.tsx`)

Wraps everything in this exact provider order (outer to inner):
1. `SafeAreaProvider`
2. `ErrorBoundary`
3. `QueryClientProvider` (queryClient = new QueryClient())
4. `GameProvider`
5. `GestureHandlerRootView`
6. `KeyboardProvider`
7. Stack navigator with `headerShown: false` and three screens: `(tabs)`, `(game)`, `leaderboard`

Fonts are loaded with `useFonts` from `@expo-google-fonts/inter`. If fonts are not loaded and there is no font error, return `null` (blank while loading). Call `SplashScreen.preventAutoHideAsync()` at module level. Call `SplashScreen.hideAsync()` in a `useEffect` once `fontsLoaded || fontError` is true.

---

## GAME CONTEXT (`context/GameContext.tsx`)

### Data Types

```ts
type Player = {
  id: string;       // timestamp + random string
  name: string;
  score: number;
  gamesPlayed: number;
};

type ScoreEvent = {
  playerName: string;
  delta: number;    // points earned this round
  reason: string;   // human-readable explanation
};

type GameSession = {
  players: string[];         // player names in order
  imposterIndex: number;     // which index is the imposter
  word: string;              // wordA — what the crew sees
  imposterWord: string;      // wordB — what the imposter sees (the decoy)
  theme: string;
  revealed: boolean[];       // has each player tapped their word reveal
  votes: Record<number, number>; // voterIndex → suspectIndex
  round: number;
};
```

### Storage

AsyncStorage key: `"imposter_words_players_v2"` (bumped to v2 to avoid old data conflicts). Only `players` (the `Player[]` array) is persisted — game sessions are ephemeral.

### Context Functions

**`addPlayer(name)`** — adds a new player with score 0 and gamesPlayed 0. ID = `Date.now().toString() + Math.random().toString(36).substring(2, 9)`.

**`removePlayer(id)`** — removes by id, saves to storage.

**`clearPlayers()`** — sets players to `[]`, removes from AsyncStorage.

**`startGame(playerNames, theme)`** — registers any new names in the persistent player list, then calls `buildSession(playerNames, theme, 1)` and sets it as `currentSession`.

**`buildSession(playerNames, theme, round)`** (internal) — imports `getRandomWordPair` at the module top level (NOT inside the function body with `require`). Picks a random word pair for the theme. `word = pair.wordA` (crew sees this). `imposterWord = pair.wordB` (imposter sees this). `imposterIndex = Math.floor(Math.random() * playerNames.length)`. Returns a `GameSession` with `revealed` initialised to all-false array and `votes: {}`.

**`nextRound()`** — calls `buildSession` with the same `currentSession.players`, same `currentSession.theme`, and `currentSession.round + 1`. Replaces `currentSession`. Does NOT navigate — the calling screen handles routing.

**`markRevealed(index)`** — sets `revealed[index] = true` via immutable state update.

**`castVote(voterIndex, suspectIndex)`** — sets `votes[voterIndex] = suspectIndex` via immutable state update.

**`calculateScores()`** — reads from `currentSession` and returns `ScoreEvent[]`. Logic:
1. Build `voteCounts: Record<number, number>` — count how many votes each player received.
2. `imposterVotes = voteCounts[imposterIndex] || 0`
3. `majority = Math.floor(n / 2) + 1`
4. `imposterCaught = imposterVotes >= majority`
5. `maxVotes = Math.max(...Object.values(voteCounts), 0)`
6. `isTie = (playersWithTopVotes > 1) && (topCount === imposterVotes)` — true if the imposter tied at top
7. `allCorrect = imposterVotes === (n - 1)` — every non-imposter voted correctly
8. `stealthBonus = imposterVotes === 0` — nobody voted for the imposter

Scoring rules (evaluated in priority order):
- **Tie case** (`isTie && !imposterCaught`): Imposter gets **+1 pt**, reason: "Survived the confusion (tie)"
- **Stealth bonus** (`stealthBonus`): Imposter gets **+4 pts**, reason: "Stealth bonus! Zero votes"
- **Imposter escaped** (not caught, not tie, not stealth): Imposter gets **+3 pts**, reason: "Escaped undetected"
- **Imposter caught**: Each crew member who voted correctly gets points. If `allCorrect` → **+3 pts each**, reason: "Perfect round bonus!". Otherwise → **+2 pts each**, reason: "Voted correctly". Imposter gets nothing.

**`applyScores(events)`** — for each player in the persistent `players` list who is also in `currentSession.players`, find the matching ScoreEvent (by name), add `delta` to their `score`, and increment `gamesPlayed` by 1. Saves to AsyncStorage.

**`resetSession()`** — sets `currentSession = null`.

---

## WORD PAIRS (`data/wordPairs.ts`)

Export `themes` array (12 categories + "All"):
```
["Food", "Sports", "Bollywood", "Indian Cities", "Professions", "Vehicles", "Festivals", "Brands", "Tech", "Daily Life", "Relationships", "Politics", "All"]
```

Export `wordPairs: WordPair[]` with `{ theme, wordA, wordB }`. Include at least 15 pairs per theme, all India-specific and culturally relevant. Examples:

**Food (20 pairs):** Chole Bhature/Rajma Chawal, Paneer Tikka/Chicken Tikka, Dosa/Idli, Biryani/Pulao, Chai/Coffee, Pav Bhaji/Vada Pav, Gulab Jamun/Rasgulla, Naan/Roti, Samosa/Kachori, Lassi/Buttermilk, Jalebi/Imarti, Paneer/Tofu, Aloo Paratha/Methi Paratha, Dhokla/Khaman, Pani Puri/Sev Puri, Kulfi/Ice Cream, Halwa/Kheer, Dal Makhani/Dal Tadka, Butter Chicken/Chicken Curry, Upma/Poha

**Sports (15 pairs):** Cricket/Football, IPL/PSL, Virat Kohli/MS Dhoni, Badminton/Tennis, Kabaddi/Kho Kho, Hockey/Basketball, Test Match/T20 Match, Bowler/Batsman, Umpire/Referee, Six/Four, PV Sindhu/Saina Nehwal, Neeraj Chopra/Abhinav Bindra, Pro Kabaddi/ISL, Pitch/Wicket, Over/Innings

**Bollywood (15 pairs):** Shah Rukh Khan/Salman Khan, Deepika Padukone/Alia Bhatt, DDLJ/Kabhi Khushi Kabhie Gham, Ranveer Singh/Ranbir Kapoor, Amitabh Bachchan/Dharmendra, Lagaan/Swades, Karan Johar/Sanjay Leela Bhansali, Hero/Villain, AR Rahman/Shankar Ehsaan Loy, Item Song/Romantic Song, Priyanka Chopra/Katrina Kaif, 3 Idiots/Taare Zameen Par, Kapoor Family/Bachchan Family, Mumbai Film City/Ramoji Film City, Box Office/OTT Platform

**Indian Cities (15 pairs):** Mumbai/Delhi, Bangalore/Hyderabad, Chennai/Kolkata, Jaipur/Jodhpur, Goa/Kerala, Pune/Nagpur, Ahmedabad/Surat, Varanasi/Mathura, Amritsar/Ludhiana, Chandigarh/Shimla, Indore/Bhopal, Lucknow/Agra, Kochi/Thiruvananthapuram, Mysuru/Mangaluru, Patna/Ranchi

**Professions (15 pairs):** Doctor/Engineer, Teacher/Professor, Lawyer/Judge, Chef/Baker, Pilot/Air Hostess, Police Officer/Army Officer, Accountant/Banker, Journalist/Reporter, Architect/Civil Engineer, Dentist/Surgeon, Software Developer/Data Scientist, CA/CFO, Entrepreneur/Investor, Actor/Director, Nurse/Paramedic

**Vehicles (15 pairs):** Auto Rickshaw/Taxi Cab, Bullet Train/Metro Train, Royal Enfield/Hero Splendor, Maruti Suzuki/Tata Motors, Tempo/Truck, Cycle Rickshaw/E-Rickshaw, Boat/Ship, Helicopter/Aeroplane, Scooter/Motorcycle, SUV/Sedan, Shatabdi Express/Rajdhani Express, Local Train/Suburban Bus, Tempo Traveller/Innova, Ola/Uber, Tractor/Harvester

**Festivals (15 pairs):** Diwali/Holi, Eid/Christmas, Navratri/Durga Puja, Ganesh Chaturthi/Janmashtami, Onam/Pongal, Baisakhi/Lohri, Makar Sankranti/Uttarayan, Raksha Bandhan/Bhai Dooj, Dussehra/Ram Navami, New Year/Republic Day, Guru Nanak Jayanti/Mahavir Jayanti, Chhath Puja/Karma Puja, Bihu/Bhogali Bihu, Karwa Chauth/Teej, Independence Day/Gandhi Jayanti

**Brands (15 pairs):** WhatsApp/Telegram, Flipkart/Amazon, Zomato/Swiggy, Ola/Rapido, Paytm/PhonePe, HDFC Bank/SBI, Amul/Mother Dairy, Bata/Liberty Shoes, Cadbury/Nestle, Britannia/Parle, Airtel/Jio, BSNL/Vi, Tata Tea/Red Label, LIC/HDFC Life, Bajaj/TVS

**Tech (15 pairs):** Android/iOS, Google/Bing, ChatGPT/Gemini, Python/Java, React/Angular, Instagram/Snapchat, YouTube/Netflix, LinkedIn/Twitter, Wi-Fi/Hotspot, Cloud Storage/Hard Drive, UPI/NEFT, App Store/Play Store, Laptop/Desktop, Zoom/Google Meet, GitHub/GitLab

**Daily Life (15 pairs):** Morning Walk/Evening Walk, Newspaper/News App, Alarm Clock/Phone Alarm, Dhobi/Washing Machine, Kirana Store/Supermarket, Sabzi Mandi/Vegetable Delivery App, Bai/Housekeeper, Chowkidar/Security Guard, Milkman/Milk Subscription App, Bank Queue/Net Banking, Gas Cylinder/Piped Gas, Cooler/AC, Inverter/Generator, Water Tanker/Municipal Water, Rickshaw/E-Scooter

**Relationships (15 pairs):** Nani/Dadi, Mama/Chacha, Bhabhi/Sister-in-Law, Samdhi/Father-in-Law, Jiju/Devar, Best Friend/Close Friend, Neighbor/Flatmate, Colleague/Classmate, Girlfriend/Fiance, Arranged Marriage/Love Marriage, Joint Family/Nuclear Family, Mausa/Fufa, Bua/Maasi, Childhood Friend/School Friend, Mentor/Guide

**Politics (15 pairs):** Prime Minister/Chief Minister, Lok Sabha/Rajya Sabha, BJP/Congress, Governor/Mayor, Election Commission/Supreme Court, State Government/Central Government, MLA/MP, Manifesto/Budget, Opposition/Ruling Party, Panchayat/Municipality, President/Vice President, Cabinet Minister/State Minister, Ballot/EVM, Voter ID/Aadhaar, Exit Poll/Opinion Poll

Export `getWordPairsForTheme(theme)` — returns all pairs if theme is "All", else filters by theme.
Export `getRandomWordPair(theme)` — returns a random pair from the filtered list.

---

## SCREEN: HOME (`app/(tabs)/index.tsx`)

Layout: `View` container with `backgroundColor: colors.background`, no scroll — just a single `View` with inner padding.

**Padding:** `paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 24`, `paddingHorizontal: 20`. Bottom padding accounts for tab bar: 80+ px on native.

**Logo row** (top):
- `Image` from `require("../../assets/images/icon.png")`, size 52×52, `borderRadius: 14`, `resizeMode: "cover"`
- Next to it: app name "Imposter Words" in `Inter_700Bold`, 28px, `colors.foreground`; subtitle "The party word game" in `Inter_400Regular`, 13px, `colors.mutedForeground`
- Uses `flexDirection: "row"`, `gap: 12`, `marginBottom: 32`

**Hero card:**
- `borderRadius: 24`, `padding: 28`, `marginBottom: 16`
- Has an absolutely-positioned background tint: `backgroundColor: colors.primary`, `opacity: 0.12`
- Has an absolutely-positioned border overlay: `borderRadius: 24`, `borderWidth: 1`, `borderColor: colors.primary + "40"`
- Label: "NEW GAME" — 13px, `Inter_600SemiBold`, `colors.primary`, `textTransform: "uppercase"`, `letterSpacing: 1.5`, `marginBottom: 10`
- Heading: "One player\ngot no word" — 26px, `Inter_700Bold`, `colors.foreground`, `lineHeight: 33`, `marginBottom: 8`
- Subtitle: "Find the imposter before they blend in. Are you brave enough?" — 14px, `Inter_400Regular`, `colors.mutedForeground`, `lineHeight: 21`, `marginBottom: 24`
- "Start Game" button: `backgroundColor: colors.primary`, `borderRadius: 14`, `paddingVertical: 16`, row layout with `Feather name="play"` (size 20, `colors.primaryForeground`) and text "Start Game" in `Inter_700Bold`, 17px, `colors.primaryForeground`
- Button `onPress`: `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)` then `router.push("/(game)/setup")`

**Stats row** (two equal cards side by side, `gap: 12`, `marginBottom: 16`):
- Left card: large number = `players.length`, label = "Players saved"
- Right card: large number = `Math.max(...players.map(p => p.gamesPlayed), 0)` (max across all players), label = "Games played"
- Each: `backgroundColor: colors.card`, `borderRadius: 18`, `padding: 18`
- Number: 28px, `Inter_700Bold`, `colors.foreground`; label: 13px, `Inter_400Regular`, `colors.mutedForeground`

**Leaderboard row:**
- `backgroundColor: colors.card`, `borderRadius: 18`, `padding: 18`, `flexDirection: "row"`, `alignItems: "center"`, `gap: 14`, `marginBottom: 16`
- Icon container (44×44, `borderRadius: 22`, `backgroundColor: colors.accent + "22"`): `Feather name="award"`, size 22, `colors.accent`
- Title: "Leaderboard", `Inter_600SemiBold`, 16px, `colors.foreground`
- Subtitle: if there's a top player → "{topPlayer.name} leads with {topPlayer.score} pts", else "No scores yet" — 13px, `Inter_400Regular`, `colors.mutedForeground`
- Chevron right: `Feather name="chevron-right"`, size 18, `colors.mutedForeground`
- `onPress`: `Haptics.impactAsync(Light)` then `router.push("/leaderboard")`

**How to Play card:**
- `backgroundColor: colors.card`, `borderRadius: 18`, `padding: 20`
- Title: "How to Play", `Inter_600SemiBold`, 15px
- 4 steps, each with a numbered circle badge (`backgroundColor: colors.primary + "22"`, 26×26, borderRadius 13) with the step number in `colors.primary`, and step text to the right:
  1. "Add player names and pick a category"
  2. "Each player secretly taps their name to see their word — or discovers they are the Imposter"
  3. "Everyone gives clues without saying their word. The Imposter bluffs!"
  4. "Vote on who you think is the Imposter and reveal the truth"

---

## SCREEN: SETUP (`app/(game)/setup.tsx`)

**State:** `playerNames: string[]` (starts with `[""]`), `selectedTheme: string` (starts with `"All"`). `inputRefs` array for auto-focus between fields.

**Header:** Back button (40×40 circle, `backgroundColor: colors.card`, arrow-left icon), then "Game Setup" title in `Inter_700Bold`, 22px.

**Category section:**
- Section label: "CATEGORY" (uppercase, `Inter_600SemiBold`, 12px, `colors.mutedForeground`, `letterSpacing: 1`)
- Horizontal `ScrollView` with theme chips
- Each chip: `paddingHorizontal: 16`, `paddingVertical: 8`, `borderRadius: 20`, `marginRight: 8`
- Active chip: `backgroundColor: colors.primary`, text `colors.primaryForeground`
- Inactive chip: `backgroundColor: colors.card`, text `colors.foreground`
- Text: `Inter_500Medium`, 14px
- Themes shown in list order, with "All" moved to the end: `themes.filter(t => t !== "All").concat(["All"])`
- `onPress`: `Haptics.selectionAsync()` then update selectedTheme

**Players section:**
- Section label: "PLAYERS (MIN 3)"
- Each player row: `backgroundColor: colors.card`, `borderRadius: 14`, `paddingHorizontal: 16`, `paddingVertical: 4`, `flexDirection: "row"`, `alignItems: "center"`
- Row number (1-indexed): 14px, `colors.mutedForeground`, `width: 24`
- `TextInput`: `flex: 1`, 16px, `colors.foreground`, `paddingVertical: 14`, `autoCapitalize: "words"`, `placeholderTextColor: colors.mutedForeground`, `returnKeyType: "next"` (or "done" for last). On submit: focus next input or `addPlayer()`.
- Remove button (`Feather name="x"`, `colors.mutedForeground`): only visible when `playerNames.length > 3`
- Min 3, max 15 players. Cannot remove below 3.

**"Add Player" row:** `Feather name="plus-circle"` + "Add Player" text in `colors.primary`, `Inter_500Medium` 15px. Hidden at 15 players.

**Footer (sticky):**
- `backgroundColor: canStart ? colors.primary : colors.secondary`
- Text "Assign Roles" (active) or "Need at least 3 players" (inactive)
- `canStart = playerNames.filter(n => n.trim()).length >= 3`
- On press (when active): `Keyboard.dismiss()`, `Haptics.notificationAsync(Success)`, `startGame(validNames, selectedTheme)`, `router.push("/(game)/reveal")`
- Helper text below button (only when active): "{N} players • {theme} theme" — 12px, `colors.mutedForeground`, centered

---

## SCREEN: REVEAL (`app/(game)/reveal.tsx`)

**State:** `viewing: number | null` (which player's overlay is open), `showWord: boolean` (whether the word is revealed in the overlay).

**Animated values:**
- `wordScale`, `wordOpacity` — spring + timing when word appears (scale from 0.6→1, opacity 0→1)
- `cardScale`, `cardOpacity` — spring + timing when the overlay card appears (scale from 0.88→1, opacity 0→1)

**Main screen layout:**

**Header:**
- Back button (left), title "Tap Your Name" (`Inter_700Bold`, 22px, `flex: 1`), round badge (right): "Round {N}" in `colors.primary`, `backgroundColor: colors.primary + "22"`, `borderRadius: 20`, `paddingHorizontal: 12`, `paddingVertical: 5`
- Subtitle: "Each player secretly checks their word — don't show others!" — 14px, `colors.mutedForeground`

**Players list (vertical, `gap: 10`, `padding: 20`):**
Each player as a Pressable card (`backgroundColor: colors.card`, `borderRadius: 16`, `padding: 18`, `flexDirection: "row"`, `alignItems: "center"`, `gap: 14`):
- If already revealed: opacity 0.45, disabled
- Left avatar (44×44, `borderRadius: 22`):
  - Revealed: `backgroundColor: colors.secondary`, `Feather name="check"`, `colors.mutedForeground`
  - Not revealed: `backgroundColor: colors.primary + "22"`, `Feather name="user"`, `colors.primary`
- Player name: `Inter_600SemiBold`, 17px, `colors.foreground`, `flex: 1`
- Right side:
  - Revealed: a small badge ("Ready") — `paddingHorizontal: 10`, `paddingVertical: 4`, `borderRadius: 10`, `backgroundColor: colors.secondary`, text `colors.mutedForeground`, 12px
  - Not revealed: `Feather name="chevron-right"`, `colors.mutedForeground`
- `onPress`: `Haptics.impactAsync(Medium)`, reset animation values, set `viewing = index`, set `showWord = false`, animate card in

**Footer (pinned to bottom):**
- "Start Discussion" button: active (all revealed) → `backgroundColor: colors.primary`, text `colors.primaryForeground`. Inactive → `backgroundColor: colors.secondary`, text `colors.mutedForeground`
- When not all revealed: button text = "{X}/{N} ready..." where X = number revealed
- `onPress`: `Haptics.impactAsync(Medium)` then `router.push("/(game)/vote")`

**Word Reveal Overlay** (shown when `viewing !== null`):
- Full-screen absolute overlay: `backgroundColor: "rgba(0,0,0,0.93)"`, `zIndex: 100`
- Animated card (`backgroundColor: colors.card + "EE"`, `borderRadius: 26`, `padding: 28`, `width: "100%"`, `alignItems: "center"`)
- Player name at top: `Inter_700Bold`, 26px, white
- Subtitle: "only you can see this" — 13px, `rgba(255,255,255,0.45)`
- Word box (`backgroundColor: "rgba(255,255,255,0.07)"`, `borderRadius: 20`, `paddingVertical: 36`, `paddingHorizontal: 24`, `width: "100%"`, `alignItems: "center"`, `marginBottom: 22`):
  - **Before reveal** (`!showWord`): label "Your Word", `Feather name="eye-off"` (size 38, `rgba(255,255,255,0.25)`), hint "tap to reveal"
  - **After reveal** (`showWord`): Animated.View with spring animation. Label "Your Word" (11px, `rgba(255,255,255,0.35)`, uppercase, `letterSpacing: 1.8`). Word text: 30px, `Inter_700Bold`, white. Hint "Don't say it directly!" (14px, `rgba(255,255,255,0.35)`, `marginTop: 14`)
- **Which word to show:** `wordToShow = (viewing === currentSession.imposterIndex) ? currentSession.imposterWord : currentSession.word`. The imposter sees the decoy word. There is NO label or indication that they are the imposter — they just see a different word than everyone else.
- Below word box:
  - If `!showWord`: "Reveal My Word" button (`backgroundColor: colors.primary`, `colors.primaryForeground`, `Inter_700Bold`, 17px, full width, `borderRadius: 16`, `paddingVertical: 18`). `onPress`: `Haptics.notificationAsync(Success)`, `setShowWord(true)`, animate word in
  - If `showWord`: "Got it — lock it in" link (`colors: rgba(255,255,255,0.4)`, `Inter_500Medium`, 15px, centered). `onPress`: `markRevealed(viewing)`, `Haptics.impactAsync(Light)`, set `viewing = null`, `showWord = false`

---

## SCREEN: VOTE (`app/(game)/vote.tsx`)

**State:**
- `votingFor: number | null` — which player's voting overlay is open
- `phase: "voting" | "results"`
- `scoreEvents: ScoreEvent[]` — computed after reveal
- `confetti: boolean` — drives Confetti component
- `scoresApplied: boolean` — prevents double-scoring

**Animated values:**
- `overlayScale`, `overlayOpacity` — voting overlay card entrance (0.88→1 scale, 0→1 opacity)
- `resultScale`, `resultOpacity` — results overlay entrance (0.85→1 scale, 0→1 opacity)

**Derived values (computed at render time):**
```ts
const voteCounts: Record<number, number> = {}; // how many votes each player got
const allVoted = Object.keys(votes).length === n;
const imposterVotes = voteCounts[imposterIndex] || 0;
const majority = Math.floor(n / 2) + 1;
const imposterCaught = imposterVotes >= majority;
```

**Main voting screen:**

**Header:** "Voting" title (`Inter_700Bold`, 22px, `flex: 1`), round badge right side (uses `colors.accent` colour scheme this time — yellow). Subtitle: "Each player taps their name to secretly vote".

**Section label:** "{X}/{N} voted" — 12px, uppercase, `colors.mutedForeground`, `marginHorizontal: 20`.

**Player list (ScrollView):**
Each player card:
- `backgroundColor: colors.card`, `borderRadius: 16`, `padding: 18`, `marginHorizontal: 20`, `marginBottom: 10`, `flexDirection: "row"`, `gap: 14`
- If voted: `borderWidth: 2`, `borderColor: colors.primary + "44"` (green outline shows voted)
- Left avatar (44×44, borderRadius 22):
  - Voted: `backgroundColor: colors.primary + "22"`, `Feather name="check-circle"`, `colors.primary`
  - Not voted: `backgroundColor: colors.secondary`, `Feather name="user"`, `colors.mutedForeground`
- Player name: `Inter_600SemiBold`, 16px
- Right:
  - Voted: badge "Voted" (`backgroundColor: colors.primary + "22"`, `colors.primary`, `Inter_600SemiBold`, 12px)
  - Not voted: chevron-right
- `onPress`: `Haptics.impactAsync(Medium)`, animate overlay in, set `votingFor = index`
- Disabled if already voted

**Bottom button:**
- Active: `backgroundColor: colors.accent`, text "Reveal the Imposter!" (`colors.accentForeground`, `Inter_700Bold`, 17px) — yellow button
- Inactive: `backgroundColor: colors.secondary`, text "Waiting for {X} more vote{s}..."
- `onPress` (when all voted and not yet applied): `Haptics.notificationAsync(Success)`, calculate scores, apply scores, set phase to "results", animate results in
  - After 300ms: if `imposterCaught`, `setConfetti(true)` and after 3500ms `setConfetti(false)`
  - Else: after 400ms `Haptics.notificationAsync(Error)` (vibrate for imposter escape)

**Per-player voting overlay** (shown when `votingFor !== null`):
- Full-screen `rgba(0,0,0,0.92)` with `zIndex: 100`
- Animated card (`backgroundColor: colors.card`, `borderRadius: 24`, `padding: 24`, `width: "100%"`)
- Title: "{playerName}, who do you suspect?" — `Inter_700Bold`, 18px
- Subtitle: "Your vote is private" — 13px, `colors.mutedForeground`
- List of ALL other players (skip `votingFor`):
  Each as a `Pressable` (`backgroundColor: colors.secondary`, `borderRadius: 14`, `paddingVertical: 14`, `paddingHorizontal: 16`, `flexDirection: "row"`, `gap: 12`, `marginBottom: 8`):
  - `Feather name="user"`, size 18, `colors.mutedForeground`
  - Name: `Inter_500Medium`, 16px, `colors.foreground`, `flex: 1`
  - `Feather name="chevron-right"`, size 16
  - `onPress`: `Haptics.impactAsync(Light)`, `castVote(votingFor, idx)`, `setVotingFor(null)`
- "Cancel" link at bottom: 14px, `colors.mutedForeground`

**Results overlay** (shown when `phase === "results"`):
- Full-screen `rgba(0,0,0,0.96)` with `zIndex: 200` (above voting overlay)
- Animated with resultScale + resultOpacity
- Contains a `ScrollView` (full page scroll)
- **Result header:**
  - Icon (80×80, borderRadius 40):
    - Caught: `backgroundColor: colors.primary + "30"`, `Feather name="shield"`, size 36, `colors.primary`
    - Escaped: `backgroundColor: colors.imposter + "30"`, `Feather name="alert-triangle"`, size 36, `colors.imposter`
  - Title: "Imposter Caught!" or "Imposter Escaped!" — 30px, `Inter_700Bold`, white, centered
  - Subtitle: Caught → "The crew wins this round." / Escaped → "{imposterName} fooled everyone." — 15px, `rgba(255,255,255,0.55)`, centered
  - Imposter reveal pill:
    - Caught: `backgroundColor: colors.primary + "20"`, text `colors.primary`
    - Escaped: `backgroundColor: colors.imposter + "20"`, text `colors.imposter`
    - Text: "{imposterName} was the Imposter" — `Inter_700Bold`, 18px
  - Two side-by-side word boxes (`backgroundColor: "rgba(255,255,255,0.07)"`, `borderRadius: 14`, `paddingHorizontal: 20`, `paddingVertical: 14`, `flex: 1`):
    - Left: label "CREW WORD" (11px, `rgba(255,255,255,0.35)`, uppercase, letterSpacing 1.5), value = `currentSession.word` (22px, `Inter_700Bold`, white)
    - Right: label "DECOY WORD", value = `currentSession.imposterWord` in `colors.imposter` (red)

- **Vote distribution section:**
  - Section header: "VOTE DISTRIBUTION" (12px, `rgba(255,255,255,0.4)`, uppercase)
  - For each player, a row with: name (left, 90px wide, `Inter_500Medium`, 14px; imposter name shown in `colors.imposter` with " *" suffix), horizontal bar, vote count (right, 18px wide)
  - Bar: `height: 8`, `borderRadius: 4`, container `backgroundColor: "rgba(255,255,255,0.08)"` (flex: 1). Fill `backgroundColor: isImposter ? colors.imposter : colors.primary`, `width: percentage%`

- **Points earned section** (only if `scoreEvents.length > 0`):
  - Section header: "POINTS EARNED"
  - Each `ScoreEvent` as a row: player name left, right side has points ("+{N} pts" in `colors.primary`, `Inter_700Bold`, 16px) and reason below (11px, `rgba(255,255,255,0.35)`)
  - Rows separated by `borderBottomWidth: 1`, `borderBottomColor: "rgba(255,255,255,0.06)"`

- **Action buttons** (row with `gap: 12`):
  - "Home": `flex: 1`, `backgroundColor: colors.secondary`, `colors.foreground`, `Inter_600SemiBold` 16px, `borderRadius: 14`, `paddingVertical: 16`. `onPress`: `router.replace("/")`
  - "Next Round": `flex: 1`, `backgroundColor: colors.primary`, `colors.primaryForeground`, same styling. `onPress`: reset local state (phase, scoresApplied, votingFor, scoreEvents), call `nextRound()`, `router.replace("/(game)/reveal")`

---

## SCREEN: LEADERBOARD (`app/leaderboard.tsx`)

Sort `players` by `score` descending.

**Header:** Back button + "Leaderboard" title. If any players exist, show a trash icon (`Feather name="trash-2"`, `colors.destructive`) on the right that triggers an `Alert.alert` confirmation before calling `clearPlayers()`.

**Empty state:** `Feather name="award"` (56px, `colors.mutedForeground`), "No scores yet" (18px, `Inter_600SemiBold`), "Play a game and add player names to track scores here" (14px, centered, `colors.mutedForeground`)

**Scoring reference card** (shown as `ListHeaderComponent` above the player list):
- `backgroundColor: colors.card`, `borderRadius: 16`, `padding: 16`, `marginHorizontal: 20`, `marginBottom: 20`
- Section title "SCORING" (uppercase, `Inter_600SemiBold`, 13px, `colors.mutedForeground`)
- Three rows showing: "Imposter wins (uncaught)" → "+2 pts", "Crew catches imposter" → "+1 pt each", "Wrong vote" → "0 pts"
- (Note: these are simplified display labels; the actual implemented scoring is more nuanced as described in GameContext above)

**Player cards** (`FlatList`):
- `backgroundColor: colors.card`, `borderRadius: 16`, `padding: 16`, `marginHorizontal: 20`, `marginBottom: 10`, `flexDirection: "row"`, `gap: 14`
- First place card has `borderWidth: 2`, `borderColor: colors.accent + "66"` (gold outline)
- Rank badge (36×36, borderRadius 18):
  - 1st, 2nd, 3rd: `backgroundColor: medalColor + "22"` where `medalColors = [colors.accent, "#A0AEC0", "#CD7F32"]`. Text: "1st"/"2nd"/"3rd" in matching medal colour, `Inter_700Bold` 15px
  - 4th+: `backgroundColor: colors.secondary`, text `#{n}` in `colors.mutedForeground` 13px
- Player info: name (`Inter_600SemiBold`, 16px, `colors.foreground`) + "{N} game{s} played" below (12px, `colors.mutedForeground`)
- Score (right-aligned): large number in `colors.primary`, `Inter_700Bold`, 22px; "points" label below in 11px, `colors.mutedForeground`

---

## COMPONENT: CONFETTI (`components/Confetti.tsx`)

Props: `{ active: boolean }`. Returns `null` when `!active`.

Uses **only** React Native's built-in `Animated` API. No third-party animation library.

**Particle colours:** `["#4ADE80", "#FACC15", "#818CF8", "#FB923C", "#F472B6", "#34D399", "#60A5FA", "#A78BFA"]`

**Particle count:** 60

Each particle has:
- `x: Animated.Value` — random start X across screen width
- `y: Animated.Value` — starts at -20 (offscreen top)
- `rotate: Animated.Value` — starts at 0
- `opacity: Animated.Value` — starts at 1
- `color: string` — random from palette
- `size: number` — `6 + Math.random() * 8` (6–14px)
- `shape: "square" | "circle"` — random 50/50

Created once with `useRef` (not recreated on re-render). When `active` becomes true (tracked with `useEffect`):
1. Reset all particles: random X across width, Y = `-20 - Math.random() * 200` (staggered start heights), rotate 0, opacity 1
2. For each particle, build an `Animated.sequence`:
   - `Animated.delay(Math.random() * 600)` — staggered start 0–600ms
   - `Animated.parallel`:
     - Y: fall to `height + 40`, duration 1800–3000ms
     - X: drift by `(Math.random() - 0.5) * 120` — slight horizontal drift
     - Rotate: spin to `±720` degrees (random direction)
     - Opacity: `Animated.sequence([Animated.delay(duration * 0.7), Animated.timing(opacity, { toValue: 0, duration: duration * 0.3 })])` — fade out in the last 30% of flight
3. Start all 60 with `Animated.stagger(10, animations)` — 10ms between each
4. Cleanup: stop all animations on `active = false`

Render: `View` with `StyleSheet.absoluteFill`, `pointerEvents="none"`. Each particle is an `Animated.View` with `position: "absolute"`, the particle's colour, `borderRadius: shape === "circle" ? size/2 : 2`, and transforms `[translateX(x), translateY(y), rotate]`.

The rotate interpolation maps Animated value `-720→720` to `"-720deg"→"720deg"`.

---

## HAPTIC FEEDBACK RULES

Every interactive element fires haptics. Rules:
- `Haptics.impactAsync(ImpactFeedbackStyle.Medium)` — primary button presses, opening overlays, navigating between main screens
- `Haptics.impactAsync(ImpactFeedbackStyle.Light)` — secondary actions: adding/removing players, back button, "Got it — lock it in", theme chip selection
- `Haptics.selectionAsync()` — theme chip selection (alternative to Light)
- `Haptics.notificationAsync(NotificationFeedbackType.Success)` — "Assign Roles" (start game), word reveal, revealing results
- `Haptics.notificationAsync(NotificationFeedbackType.Error)` — fired 400ms after imposter escape is revealed

---

## ANIMATION RULES (ALL SCREENS)

All animations use `useNativeDriver: true` for performance.

**Card/overlay entrance:**
- Scale: `Animated.spring` from 0.88→1, `damping: 18`, `stiffness: 200`
- Opacity: `Animated.timing` from 0→1, `duration: 200ms`
- Reset values to initial state BEFORE animating (prevents stale values on re-open)

**Word reveal:**
- Scale: `Animated.spring` from 0.6→1, `damping: 14`, `stiffness: 180`
- Opacity: `Animated.timing` from 0→1, `duration: 220ms`

**Results overlay entrance:**
- Scale: `Animated.spring` from 0.85→1, `damping: 16`, `stiffness: 180`
- Opacity: `Animated.timing` from 0→1, `duration: 250ms`

---

## NAVIGATION FLOW

```
Home (tabs/index)
  → Setup (game/setup)          [router.push]
    → Reveal (game/reveal)       [router.push]
      → Vote (game/vote)         [router.push]
        → Reveal (next round)    [router.replace — not push, prevents back-stack buildup]
        → Home                   [router.replace]
  → Leaderboard                  [router.push]
    → Back                       [router.back()]
```

All game screens use `router.replace` when going to the next round to prevent a growing navigation stack.

If `currentSession` is null on reveal or vote screens, redirect to `"/"` immediately.

---

## EDGE CASES AND GUARDS

- Setup: "Assign Roles" button is disabled (`opacity` and `backgroundColor` change) when fewer than 3 valid (non-empty, trimmed) names are entered
- Reveal: "Start Discussion" button is disabled until `currentSession.revealed.every(Boolean)`
- Vote: "Reveal the Imposter!" button is disabled until `Object.keys(votes).length === n` AND `!scoresApplied` (prevents double-scoring if button is tapped multiple times)
- A player cannot vote for themselves in the voting overlay (their own name is filtered out)
- A player cannot re-open the word reveal card after they've confirmed "Got it — lock it in"
- A player cannot open the voting overlay again after they've voted
- `nextRound()` preserves the same player names and theme but re-randomises imposter assignment and picks a new word pair
- `applyScores` increments `gamesPlayed` for every player in the session, even those who scored 0 this round
- AsyncStorage key is `"imposter_words_players_v2"` — the "v2" suffix prevents collisions with any old cached data

---

## WHAT NOT TO DO

- Do NOT use any external confetti library — build it with `Animated` only
- Do NOT tell the imposter they are the imposter — they only see a decoy word shown as "Your Word"
- Do NOT use a group vote (one shared poll) — each player votes privately in their own overlay
- Do NOT use `require()` for `wordPairs` inside a function body — import `getRandomWordPair` at the top of `GameContext.tsx`
- Do NOT persist game sessions in AsyncStorage — only persist the `Player[]` array
- Do NOT add a backend, server, or database
- Do NOT use web-only components or browser APIs
- Do NOT use any navigation header (`headerShown: false` everywhere)
- Do NOT re-navigate to setup between rounds — "Next Round" goes straight back to reveal

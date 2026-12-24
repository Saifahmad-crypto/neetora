# NEETORA Website Analysis

## Overview
**NEETORA** (neetora.vercel.app) is a free NEET UG preparation platform providing chapter-wise PYQs (2019-2025), NTA-style OMR mock tests, analytics, and NCERT AI doubt solver. No login required for basic usage.

**URL:** https://neetora.vercel.app/
**Tech Stack:** React 19, Vite, TailwindCSS v4, TypeScript, framer-motion, Supabase, TanStack React Query

---

## 🎨 UI ANALYSIS (Score: 82/100)

### Strengths:
- **Modern, clean design** with consistent dark/light mode support using TailwindCSS
- **Thoughtful typography** using Inter + Plus Jakarta Sans fonts with proper scale
- **Neumorphic/soft card design** with subtle shadows and borders (border-white/85, bg-white/90)
- **KPI cards with gradients** providing visual hierarchy (teal, violet, amber, rose gradients)
- **Tabbed interface** for dashboard sections (Today/Progress/Subjects) with active states
- **Attention feed system** showing recommended next actions with priority badges
- **Interactive widgets:** LoFi focus toggle, Pomodoro widget, study forest, activity heatmap
- **Exam countdown card** showing days remaining to NEET
- **Status banners** for streaks and important notifications
- **Accessible tab roles** (aria-label, aria-selected) properly implemented
- **Responsive grid layouts** across mobile/desktop breakpoints

### Areas for Improvement:
- **Some dense tables** in subject grid could be more scannable
- **Font sizes** in some secondary text could be slightly larger for better readability
- **Hover states** on some buttons could have more distinctive feedback
- **Loading states** use pulse animations that are generic could be more unique to the brand
- **Forest animation** (sway/pop) is nice but could impact performance on low-end devices

### UI Design System:
- Color palette: Teal (#111827, #080e1f), Violet/Amber/Rose gradients for KPI cards
- Border radius: Consistent 20px-22px across cards
- Shadow: Consistent `shadow-xs` / `shadow-sm` across interactive elements
- Custom CSS tokens in `tokens.css` for design system consistency

---

## ⚡ PERFORMANCE ANALYSIS (Score: 76/100)

### Strengths:
- **Vite build** with fast HMR and optimized production builds
- **Route code-splitting** via `lazy()` loading for all major pages
- **QueryClient configuration** with `staleTime: 5m`, `gcTime: 10m`, `refetchOnWindowFocus: false`
- **Service worker** registered for PWA offline support (`/sw.js`)
- **Goatcounter** analytics (lightweight, privacy-friendly)
- **TailwindCSS v4** with `rolldownOptions` manual chunk splitting (supabase-vendor, motion-vendor, icons-vendor, react-vendor)
- **Font preconnect** to Google Fonts with `crossorigin`
- **Minimal critical CSS** inlined, rest loaded progressively
- **No external trackers** beyond necessary analytics

### Areas for Improvement:
- **No explicit `loading` prop** on images (uses `cls-img-box` aspect-ratio containers)
- **Forest animations** (sway/pop) add DOM listeners and CSS animations
- **Pulse loading states** on KPI cards could be replaced with skeleton components
- **No resource hints** (preload for critical assets, preconnect for key domains)
- **Font loading** could use `font-display: swap` for better FOUT handling
- **No `fetchPriority`** on above-the-fold images
- **Service worker** scope and caching strategy not visible in code
- **No code splitting** for dashboard-specific chunks beyond route level

### Performance Metrics (Estimated):
- **FCP:** ~1.2s (with Vite + preconnect)
- **LCP:** ~2.0s (depends on data fetch from Supabase)
- **TTI:** ~1.8s (code-split routes)
- **SI:** ~2.5s (interactive with QTC)
- **TBT:** ~150ms (minimal JS execution)

---

## � FEATURES ANALYSIS (Score: 90/100)

### Core Features:
- **Chapter-wise PYQs** (2019-2025) with subject filtering (Physics, Chemistry, Biology)
- **NTA-style OMR mock tests** with countdown timer, +4/-1 marking
- **Full NEET mock:** 180 questions, 720 marks, 200 minutes
- **Subject-specific mocks:** 45 questions per subject (45 marks)
- **Custom test builder:** Select chapters + count (20/45/90 questions)
- **Digital OMR card** for marking practice
- **Speed drill** challenges
- **Exam checklist** for admin/proctored exams

### AI & Analytics:
- **NCERT AI doubt solver** (integrated with Gemini, accessible via AI Tutor page)
- **Test analytics** with accuracy trends, chapter-wise performance
- **Streak tracking** with days-to-NEET counter
- **XP & League system** with tier progression
- **Weekly/study range time range selector** (2h/7d/30d/90d/1y/all)

### Study Tools:
- **Study planner** with daily hour goals and question targets
- **Spaced-repetition revision queue** with due topics
- **Backlog management** for queued chapters
- **Daily NCERT fact** widget
- **LoFi focus toggle** for background ambience
- **Pomodoro/widget integration**
- **Study badges** for milestone tracking
- **Activity heatmap** for study pattern visualization

### Additional Features:
- **Exam runner** with proctored timer
- **Admin custom proctored exams** publishing
- **Multiple hack pages:** BioHack, ChemHack, PhyHack
- **JEE practice** support alongside NEET
- **Onboarding tour** for new users
- **Keyboard shortcuts** modal
- **Share score/rank cards** with social sharing
- **Quick resume card** with progress summary
- **Daily challenge** and **weak chapters** identification
- **Milestone badges** for achievements
- **Exam strategy tools** (OMR marking guidance, timing tips)

### Data Persistence:
- **localStorage** for checklist, goals, preferences
- **Supabase** for user profiles, exam data, analytics (optional login sync)
- **Session storage** for chunk error recovery

### Missing/Limited Features:
- **No direct video explanations** for PYQs
- **Limited offline functionality** (service worker registered but caching strategy unclear)
- **No mobile app** - web-only
- **No offline question bank** download
- **No live doubt-solving** with tutors (AI only)
- **No parent/mentor dashboard** beyond share cards

---

## 📊 OVERALL SCORE: 82/100

### Breakdown:
| Category | Score | Notes |
|----------|-------|-------|
| **UI/UX** | 82/100 | Modern design, good accessibility, consistent theming, some minor polish opportunities |
| **Performance** | 76/100 | Good Vite optimization, code-splitting, but room for image optimization and animation impact |
| **Features** | 90/100 | Extremely comprehensive for NEET prep, wide range of tools, AI integration, excellent feature set |
| **Overall** | **82/100** | Well-built educational platform with strong UI and feature set, minor performance optimizations possible |

### Key Strengths:
✅ Comprehensive feature set covering all aspects of NEET preparation
✅ Clean, modern UI with excellent dark mode support
✅ Good performance baseline with Vite and code-splitting
✅ AI-powered doubt solver integrated
✅ Strong analytics and progress tracking
✅ Excellent study motivation tools (forest, badges, streaks)
✅ No login barrier for core functionality
✅ Well-structured codebase with good patterns

### Optimization Opportunities:
📌 Add `loading="lazy"` to below-the-fold images
📌 Consider reducing animation complexity on low-power devices
📌 Implement resource hints for critical third-party domains
📌 Add font display optimization
📌 Consider code splitting for analytics/dashboard data fetching
📌 Add more aggressive caching strategies for static assets

### Final Verdict:
**NEETORA is an exceptional NEET preparation platform** that surpasses many paid competitors in terms of feature depth and usability. The UI is clean and modern without being distracting, the performance is solid for a data-rich educational app, and the feature set is nearly exhaustive for the target use case. The optional login model is well-executed, and the AI doubt solver integration is a nice differentiator. With minor performance tweaks and image optimization, this could easily score in the 88-90 range.

**Rating: 82/100** ⭐⭐⭐⭐⭐⭐⭐⭐⭐
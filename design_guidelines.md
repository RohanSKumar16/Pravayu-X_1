# PraVayu-X Design Guidelines

## Design Approach: Material Design System
**Rationale**: Data-heavy civic tech platform requires clear information hierarchy, robust data visualization support, and familiar interaction patterns. Material Design provides excellent support for dashboards, maps, and interactive data components.

## Core Design Principles
1. **Data Clarity First**: Every design decision prioritizes AQI data visibility and comprehension
2. **Purposeful Color**: Use color to communicate air quality levels, not decoration
3. **Responsive Intelligence**: Adapt layouts for field workers on mobile and analysts on desktop
4. **Accessible by Default**: High contrast ratios, screen reader support, multilingual considerations

---

## Color Palette

### AQI Status Colors (Primary Communication)
- **Good (0-50)**: 141 71% 48% - Green representing healthy air
- **Moderate (51-100)**: 48 89% 60% - Yellow for acceptable quality  
- **Unhealthy for Sensitive (101-150)**: 27 96% 61% - Orange warning
- **Unhealthy (151-200)**: 0 84% 60% - Red alert
- **Very Unhealthy (201-300)**: 291 64% 42% - Purple severe
- **Hazardous (301+)**: 348 83% 47% - Maroon critical

### Interface Colors

**Light Mode:**
- Primary Brand: 217 91% 60% - Professional blue for trust
- Background: 0 0% 100% - Pure white for data clarity
- Surface: 220 14% 96% - Light gray for cards/panels
- Text Primary: 222 47% 11% - Near black for readability
- Text Secondary: 215 16% 47% - Medium gray for labels
- Border: 214 32% 91% - Subtle dividers

**Dark Mode:**
- Primary Brand: 217 91% 70% - Lighter blue for visibility
- Background: 222 47% 11% - Deep navy for reduced eye strain
- Surface: 217 33% 17% - Elevated dark surface
- Text Primary: 210 20% 98% - Off-white for readability
- Text Secondary: 215 20% 65% - Muted gray for labels
- Border: 217 33% 25% - Subtle dark dividers

---

## Typography

**Font Stack**: Inter (Google Fonts) for UI, JetBrains Mono for data/numbers

### Type Scale
- **Hero/Display**: text-5xl md:text-6xl, font-bold (48px/60px)
- **Page Titles**: text-3xl md:text-4xl, font-bold (30px/36px)
- **Section Headers**: text-2xl, font-semibold (24px)
- **Card Titles**: text-xl, font-semibold (20px)
- **Body Text**: text-base, font-normal (16px)
- **Data Labels**: text-sm, font-medium (14px)
- **Caption/Meta**: text-xs, font-normal (12px)
- **AQI Numbers**: text-4xl md:text-5xl, font-mono, font-bold (36px/48px)

---

## Layout System

### Spacing Units
Use Tailwind spacing primitives: **2, 4, 6, 8, 12, 16, 20, 24**
- Component padding: p-4 to p-6
- Section spacing: py-12 md:py-16 lg:py-20
- Card gaps: gap-6 to gap-8
- Grid gutters: gap-4 to gap-6

### Responsive Grid
- **Mobile (base)**: Single column, stack all components
- **Tablet (md: 768px)**: 2-column for cards, split map/data views
- **Desktop (lg: 1024px)**: 3-column for AQI zones, side-by-side dashboard panels
- **Wide (xl: 1280px)**: 4-column grids, expanded map with sidebar

### Container Strategy
- Full-width map sections: w-full
- Dashboard content: max-w-7xl mx-auto px-4
- Data tables: max-w-6xl
- Forms: max-w-2xl

---

## Component Library

### Navigation
- **Top Bar**: Fixed header with logo, main nav links, language selector, profile/login
- Height: h-16, background with backdrop-blur, shadow-sm
- Mobile: Hamburger menu with slide-out drawer

### Dashboard Cards
- Rounded corners: rounded-lg
- Shadow: shadow-md hover:shadow-lg transition
- Padding: p-6
- Border: border border-gray-200 dark:border-gray-700

### Map Component
- **Height**: h-96 md:h-[600px] for main AQI map
- **Controls**: Floating zoom controls (top-right), layer toggles (top-left)
- **Legend**: Bottom-left fixed overlay with AQI color scale
- **Markers**: Circular pins with AQI value, color-coded by level

### Chart Components
- **Forecast Chart**: Area chart with gradient fill matching AQI colors
- **Source Breakdown**: Horizontal bar chart or donut chart
- **Trend Indicators**: Line charts with sparklines for quick insights
- Use Recharts with consistent color mapping to AQI palette

### Policy Simulation Panel
- Toggle switches with clear labels
- Before/After comparison sliders
- Impact metrics highlighted in branded cards
- Visual diff with color-coded improvements

### Citizen Report Form
- Clean vertical form layout
- Location picker with map preview
- Photo upload with drag-drop zone
- AQI level selector with visual indicators
- Submit button: Primary blue, full-width on mobile

### Chat Widget
- **Collapsed**: Fixed bottom-right, rounded-full bubble with pulse animation
- **Expanded**: w-96 h-[600px] card with header, scrollable messages, input
- **Messages**: Alternating alignment, user (right/blue), bot (left/gray)
- **Header**: Branding, minimize/close buttons
- **Input**: Fixed bottom with send button, placeholder for multilingual hint

### Data Tables
- Striped rows for readability
- Sortable headers with arrow indicators
- Hover state on rows
- Responsive: Card layout on mobile, table on desktop

### Buttons
- **Primary**: bg-blue-600 hover:bg-blue-700, text-white, px-6 py-3, rounded-md
- **Secondary**: border-2 border-blue-600 text-blue-600 hover:bg-blue-50
- **Outline on Images**: backdrop-blur-md bg-white/10 border-2 border-white text-white
- All buttons: font-medium, transition-all, shadow-sm

---

## Page-Specific Layouts

### Landing Page
- **Hero Section**: h-screen with background gradient (blue to teal), not an image
  - Large headline: "Real-Time Air Quality Intelligence for India"
  - AQI value display with live city data
  - Dual CTAs: "View Dashboard" + "Report Pollution"
- **Features Grid**: 3 columns (lg) showcasing map, forecast, chatbot with icons
- **Impact Stats**: 4-column metrics (reports submitted, cities covered, forecasts generated)
- **How It Works**: Vertical timeline with illustrations
- **CTA Section**: Full-width with policy simulation preview

### Dashboard Page
- **Layout**: Sidebar (lg) or top tabs (md/sm) for navigation
- **Main Grid**: 2x2 card layout (lg), stacked (md/sm)
  - Top-left: Live AQI Map (largest, 2 rows tall on lg)
  - Top-right: 24h Forecast Chart
  - Bottom-left: Pollution Sources Breakdown
  - Bottom-right: Quick Stats & Alerts
- **Secondary Row**: Policy simulation toggles, recent citizen reports

### Map Page (Full-Screen)
- Full viewport map: h-[calc(100vh-4rem)]
- Overlay panels for filters, AQI legend, zone details
- Bottom drawer (slide-up on mobile) for forecast data

---

## Animations
**Use Sparingly**
- Subtle fade-in for dashboard cards: transition-opacity duration-300
- Smooth map zoom/pan transitions
- Chart data transitions via Recharts defaults
- Chat widget expand/collapse: transition-all duration-200
- NO scroll-triggered animations or parallax effects

---

## Images
**No hero image required** - Use gradient background instead for clean, data-focused aesthetic.

**Icons**: Use Heroicons via CDN for consistent iconography (map-pin, chart-bar, chat-bubble, bell, cog, etc.)

**Illustrations**: Optional subtle background patterns in landing features section to add visual interest without distraction.

---

This design creates a professional, government-grade air quality platform that prioritizes data clarity while maintaining visual appeal through purposeful color coding and clean Material Design patterns.
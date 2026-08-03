# HomeEstimateIQ WordPress Homepage Build Spec (Kadence Blocks)

This is a WordPress-first recreation plan using Kadence Blocks, not raw HTML duplication.

Design direction:
- Premium, calm, and trustworthy (Zillow + NerdWallet + Apple influence)
- Spacious layout with generous whitespace
- Rounded corners throughout
- Consistent spacing rhythm
- No gradients except optional subtle background tint

## 0) Global Page Setup (Kadence + Theme)

Use these baseline settings before building sections.

- Page template: Full Width (or no sidebar)
- Content max width: 1200px
- Section max width: 1200px
- Vertical section padding: 88px desktop, 64px tablet, 48px mobile
- Horizontal inner padding: 32px desktop, 24px tablet, 20px mobile
- Border radius scale:
  - Large surfaces: 24px
  - Cards: 18px
  - Pills/chips/buttons: 999px or 12px

Color system:
- Primary: #1F6FEB
- Primary hover: #195FCC
- Text: #101828
- Secondary text: #475467
- Border: #E4E7EC
- Soft background: #F8FAFC
- Card background: #FFFFFF
- Accent success (trust checks): #12B76A

Typography:
- Heading font: Manrope or Plus Jakarta Sans
- Body font: Inter
- H1: 56/60, weight 700 (desktop), 42/48 (tablet), 34/40 (mobile)
- H2: 40/46 desktop, 32/38 tablet, 28/34 mobile
- Body: 18/30 desktop, 17/28 tablet, 16/26 mobile

## 1) Hero Section

Kadence block structure:
- Row Layout (1 column, contained 1200px)
- Advanced Heading (eyebrow)
- Advanced Heading (H1)
- Advanced Text
- Buttons (2)
- Row Layout (trust bullets/chips in 4 columns on desktop, stack on mobile)

Container styling:
- Background: #FFFFFF
- Border: 1px solid #E4E7EC
- Border radius: 28px
- Padding: 64px 56px desktop, 48px 36px tablet, 36px 24px mobile
- Box shadow: 0 8px 30px rgba(16,24,40,0.06)

Copy:
- Eyebrow: Trusted homeowner planning
- H1: Know what your remodel should cost before you spend a dollar.
- Supporting text: HomeEstimateIQ helps you plan smarter with project-specific hubs, transparent calculators, and quote comparison guidance so you can make confident decisions before signing a contract.

Buttons:
- Primary button: Explore Project Hubs (link to #project-categories)
- Secondary button: View All Calculators (link to /all-calculators)

Trust chips:
- Accurate estimates
- Compare quotes
- Built for homeowners
- Free planning tools

## 2) Project Category Cards (Bathroom, Kitchen, Roofing, Flooring, Decks)

Kadence block structure:
- Row Layout (1 column)
- Section heading group:
  - Advanced Heading (eyebrow)
  - Advanced Heading (H2)
  - Advanced Text
- Row Layout (5 cards; desktop 3+2 using two row layouts, tablet 2 columns, mobile 1)
- Each card:
  - Icon block (or icon in Info Box)
  - Small index label (Text)
  - Advanced Heading (H3)
  - Text
  - Button (text link style)

Section anchor:
- Add HTML anchor on Row Layout: project-categories

Card styling:
- Background: #FFFFFF
- Border: 1px solid #E4E7EC
- Radius: 20px
- Padding: 28px
- Min height: 250px
- Hover: translateY(-2px), shadow 0 10px 25px rgba(16,24,40,0.08)

Section copy:
- Eyebrow: Project Hubs
- H2: Choose your project type and start planning.
- Supporting: Each hub is focused on one project category and gives homeowners practical guidance before launching the calculator.

Cards:
- 01 Bathroom Remodel
  - Text: Estimate fixtures, waterproofing, and labor with a clear view of full project scope.
  - CTA: Open Bathroom Hub
  - Link: /bathroom-remodel
- 02 Kitchen Remodel
  - Text: Plan cabinetry, appliance, and layout decisions with structured budget guidance.
  - CTA: Open Kitchen Hub
  - Link: /kitchen-remodel
- 03 Roofing
  - Text: Compare material systems, labor assumptions, and project scope before gathering bids.
  - CTA: Open Roofing Hub
  - Link: /roof-replacement
- 04 Flooring
  - Text: Evaluate finish options and installation costs across realistic material scenarios.
  - CTA: Open Flooring Hub
  - Link: /flooring-installation
- 05 Decks
  - Text: Understand outdoor project costs with planning support for scope, materials, and labor.
  - CTA: Open Deck Hub
  - Link: /deck-builder

Recommended icons (Kadence/Icon Library equivalents):
- Bathroom: bath or shower icon
- Kitchen: kitchen set or utensils icon
- Roofing: roof/home-roof icon
- Flooring: grid/tiles icon
- Decks: railing/planks or outdoor platform icon

## 3) Trust Section (Value of Platform)

Kadence block structure:
- Row Layout (2 columns desktop, 1 column mobile)
- Left: heading + supporting text + button
- Right: 3 stacked trust cards (Icon + title + 1-2 lines)

Container styling:
- Background: #F8FAFC
- Border radius: 24px
- Padding: 56px desktop, 36px mobile

Copy:
- Eyebrow: Why Homeowners Trust HomeEstimateIQ
- H2: Plan with confidence before you commit to contractor pricing.
- Supporting: We combine structured project inputs, regional pricing logic, and quote-comparison context so homeowners can make clearer budget decisions.
- Optional CTA: See How It Works

Trust cards:
- Transparent assumptions
  - Understand what is driving your estimate and where to pressure-test bids.
- Regional context
  - Pricing reflects state and ZIP-level adjustments for more realistic ranges.
- Better quote decisions
  - Compare contractor quotes against expected ranges and scope assumptions.

## 4) Popular Calculators Section

Kadence block structure:
- Row Layout
- Advanced Heading (eyebrow + H2 + text)
- Kadence Posts or Advanced Gallery-style cards (5 manual cards if no CPT)

Layout:
- Desktop: 3 columns first row, 2 columns second row
- Card radius: 18px
- Card padding: 24px

Copy:
- Eyebrow: Popular Calculators
- H2: Start with the estimator that matches your project.
- Supporting: Every calculator is built to help you set realistic expectations before collecting bids.

Calculator cards:
- Bathroom Remodel Cost Estimator
- Kitchen Remodel Cost Estimator
- Roof Replacement Cost Estimator
- Flooring Installation Cost Estimator
- Deck Builder Cost Estimator

CTA on each card:
- Open Calculator

## 5) Latest Homeowner Guides

Kadence block structure:
- Row Layout
- Heading group
- Posts block filtered by category: Homeowner Guides

Posts block settings:
- Show 3 posts desktop, 2 tablet, 1 mobile
- Card style: clean, no heavy shadows
- Meta: date + reading time (if available)
- Excerpt length: 20-24 words
- CTA: Read guide

Copy:
- Eyebrow: Latest Guides
- H2: Homeowner education for smarter renovation decisions.
- Supporting: Learn how to evaluate scope, compare quotes, and reduce budget surprises.

Fallback manual guide cards (if no WP posts yet):
- Bathroom Remodel Budget Planning Checklist
- How to Compare Contractor Quotes Without Missing Scope Gaps
- Timeline Planning: What Delays Remodels and How to Prevent Them

## 6) Newsletter Signup

Kadence block structure:
- Row Layout (1 column)
- Form block (Kadence Form or integrated email plugin block)

Container styling:
- Background: #FFFFFF
- Border: 1px solid #E4E7EC
- Radius: 22px
- Padding: 48px desktop, 32px mobile
- Center alignment

Copy:
- Eyebrow: Stay Informed
- H2: Get homeowner-first remodeling guidance in your inbox.
- Supporting: Monthly insights on planning, budgeting, and quote evaluation. No spam.

Form fields:
- First Name (optional)
- Email (required)
- Submit button label: Subscribe

Consent helper text:
- By subscribing, you agree to receive planning updates. You can unsubscribe at any time.

## 7) Footer

Kadence block structure:
- Row Layout (3 columns desktop, stacked mobile)
- Column 1: brand + one-sentence value statement
- Column 2: navigation links
- Column 3: legal/support links
- Bottom row: copyright

Footer styling:
- Top border: 1px solid #E4E7EC
- Padding top: 48px
- Padding bottom: 28px
- Background: transparent or #F8FAFC

Footer copy:
- Brand statement: HomeEstimateIQ helps homeowners plan remodeling budgets with clarity.
- Nav links: Project Hubs, Calculators, Guides, Dashboard
- Legal/support: Privacy Policy, Terms, Contact
- Copyright: © HomeEstimateIQ

## Spacing & Consistency Checklist

Apply this across all sections:
- Section gap: 88px desktop, 64px tablet, 48px mobile
- Heading-to-body spacing: 16px
- Body-to-buttons spacing: 24px
- Card internal spacing: 14-18px rhythm
- Keep line lengths readable (max 60-70 characters for key paragraphs)
- Avoid visual clutter: no heavy outlines, no loud colors

## Kadence Implementation Notes

- Use Row Layout as the base wrapper for each section; avoid deeply nested columns unless needed.
- Save each section as a reusable Design Library item for easy editing.
- Use global color palette and typography tokens in Kadence to keep consistency.
- Prefer subtle hover motion and low-elevation shadows.
- Keep icon stroke style consistent across all category cards.

## Optional Subtle Background (if desired)

If the page feels too flat, use one subtle effect only:
- Section background tint #F8FAFC on trust and guides only
- No strong gradients, no textured backgrounds

# HomeEstimateIQ Homepage Build Checklist (WordPress + Kadence)

Use this as a direct implementation checklist in WordPress admin.

## Preflight

- Create new page: Home
- Template: Full Width (no sidebar)
- Set page as static homepage in Settings > Reading
- Confirm Kadence Blocks plugin is active
- Confirm header/footer are managed by theme builder

## Global Style Tokens

- Max content width: 1200px
- Section vertical padding: 88px desktop, 64px tablet, 48px mobile
- Section horizontal padding: 32px desktop, 24px tablet, 20px mobile
- Radius:
  - Large containers: 24-28px
  - Cards: 18-20px
  - Pills/buttons: 12px or full pill
- Colors:
  - Primary: #1F6FEB
  - Primary hover: #195FCC
  - Text: #101828
  - Secondary text: #475467
  - Border: #E4E7EC
  - Soft background: #F8FAFC
  - White: #FFFFFF
- Typography:
  - Headings: Manrope (or Plus Jakarta Sans)
  - Body: Inter

## 1) Hero Section

Blocks:
- Row Layout (single column, contained)
- Eyebrow text
- H1
- Supporting paragraph
- Buttons (2)
- Small trust chips row

Copy:
- Eyebrow: Trusted homeowner planning
- H1: Know what your remodel should cost before you spend a dollar.
- Body: HomeEstimateIQ helps you plan smarter with project-specific hubs, transparent calculators, and quote-comparison guidance so you can make confident decisions before signing a contract.

Buttons:
- Primary: Explore Project Hubs -> #project-categories
- Secondary: View All Calculators -> /all-calculators

Trust chips:
- Accurate estimates
- Compare quotes
- Built for homeowners
- Free planning tools

Style:
- White background, 1px border, radius 28px
- Padding: 64px/56px desktop, 48px/36px tablet, 36px/24px mobile
- Soft shadow only

## 2) Project Category Cards

Blocks:
- Row Layout wrapper with anchor: project-categories
- Section heading (eyebrow + H2 + body)
- Card grid (5 cards)

Heading copy:
- Eyebrow: Project Hubs
- H2: Choose your project type and start planning.
- Body: Each hub is focused on one project category and gives homeowners practical guidance before launching the calculator.

Cards:
- Bathroom Remodel
  - Text: Estimate fixtures, waterproofing, and labor with a clear view of full project scope.
  - CTA: Open Bathroom Hub -> /bathroom-remodel
  - Icon: Bath/Shower
- Kitchen Remodel
  - Text: Plan cabinetry, appliance, and layout decisions with structured budget guidance.
  - CTA: Open Kitchen Hub -> /kitchen-remodel
  - Icon: Kitchen/Utensils
- Roofing
  - Text: Compare material systems, labor assumptions, and project scope before gathering bids.
  - CTA: Open Roofing Hub -> /roof-replacement
  - Icon: Roof/Home roofline
- Flooring
  - Text: Evaluate finish options and installation costs across realistic material scenarios.
  - CTA: Open Flooring Hub -> /flooring-installation
  - Icon: Tile/Grid
- Decks
  - Text: Understand outdoor project costs with planning support for scope, materials, and labor.
  - CTA: Open Deck Hub -> /deck-builder
  - Icon: Deck/Railing

Card style:
- Background white, border #E4E7EC, radius 20px
- Padding 28px
- Subtle hover lift and shadow

## 3) Trust Section

Blocks:
- Row Layout (2 columns desktop, 1 column mobile)
- Left: eyebrow + H2 + body + optional button
- Right: 3 trust mini-cards (icon + title + supporting text)

Copy:
- Eyebrow: Why Homeowners Trust HomeEstimateIQ
- H2: Plan with confidence before you commit to contractor pricing.
- Body: We combine structured project inputs, regional pricing logic, and quote-comparison context so homeowners can make clearer budget decisions.

Trust cards:
- Transparent assumptions
- Regional context
- Better quote decisions

Style:
- Soft background #F8FAFC, radius 24px, generous padding

## 4) Popular Calculators Section

Blocks:
- Section heading
- 5 cards (manual) or Posts block if calculators are posts/CPT

Heading copy:
- Eyebrow: Popular Calculators
- H2: Start with the estimator that matches your project.
- Body: Every calculator is built to help you set realistic expectations before collecting bids.

Cards:
- Bathroom Remodel Cost Estimator -> /bathroom-remodel
- Kitchen Remodel Cost Estimator -> /kitchen-remodel
- Roof Replacement Cost Estimator -> /roof-replacement
- Flooring Installation Cost Estimator -> /flooring-installation
- Deck Builder Cost Estimator -> /deck-builder

CTA text:
- Open Calculator

## 5) Latest Homeowner Guides

Blocks:
- Section heading
- Posts block filtered to category: Homeowner Guides

Heading copy:
- Eyebrow: Latest Guides
- H2: Homeowner education for smarter renovation decisions.
- Body: Learn how to evaluate scope, compare quotes, and reduce budget surprises.

Posts settings:
- 3-up desktop, 2 tablet, 1 mobile
- Show title, excerpt, date
- Keep card style clean and light

Fallback manual cards if no posts:
- Bathroom Remodel Budget Planning Checklist
- How to Compare Contractor Quotes Without Missing Scope Gaps
- Timeline Planning: What Delays Remodels and How to Prevent Them

## 6) Newsletter Signup

Blocks:
- Row Layout container
- Eyebrow + H2 + body
- Kadence Form (or your email plugin form block)

Copy:
- Eyebrow: Stay Informed
- H2: Get homeowner-first remodeling guidance in your inbox.
- Body: Monthly insights on planning, budgeting, and quote evaluation. No spam.

Form fields:
- First Name (optional)
- Email (required)
- Submit: Subscribe

Helper text:
- By subscribing, you agree to receive planning updates. You can unsubscribe at any time.

Style:
- White background, 1px border, radius 22px, centered content

## 7) Footer

Blocks:
- 3-column row
- Column 1: brand + value statement
- Column 2: navigation links
- Column 3: legal/support links
- Bottom copyright row

Footer content:
- Brand statement: HomeEstimateIQ helps homeowners plan remodeling budgets with clarity.
- Links: Project Hubs, Calculators, Guides, Dashboard
- Legal: Privacy Policy, Terms, Contact
- Copyright: © HomeEstimateIQ

## QA Pass (Do This Before Publish)

- Spacing consistency verified between all sections
- Card radii and borders consistent
- Button styles consistent
- Mobile stacking clean with no cramped text
- No heavy shadows
- No strong gradients
- Link targets tested
- Core Web Vitals sanity check (image sizes and no layout shift)

## Final Visual Direction Reminder

Target feel: modern, calm, and premium.
Avoid contractor-site visual noise.
Prioritize whitespace, clarity, and readable typography.

# HomeEstimateIQ

HomeEstimateIQ is a home improvement estimation tool designed to help homeowners calculate costs for bathroom, kitchen, roofing, and deck projects.

The information architecture is organized into two experiences:

- Marketing Website: project research and planning hub pages
- Calculator Application: estimate generation, quote analysis, and saved project workflows

## Project structure

- `index.html` - marketing home page
- `bathroom-remodel.html` - bathroom remodel hub page
- `kitchen-remodel.html` - kitchen remodel hub page
- `roof-replacement.html` - roof replacement hub page
- `flooring-installation.html` - flooring installation hub page
- `deck-builder.html` - deck builder hub page
- `all-calculators.html` - calculator application entry and launcher
- `calculator.html` - shared calculator page shell driven by query parameter and configuration
- `dashboard.html` - calculator application My Home dashboard
- `project-details.html` - saved project details view
- `style.css` - base styling
- `script.js` - starter JavaScript logic
- `app/` - scalable calculator architecture
- `app/config/pricing-templates.js` - shared pricing and regional templates
- `app/config/calculator-definitions.js` - calculator-specific questions, options, labels, and page content
- `app/core/calculator-engine.js` - reusable pricing engine and regional services
- `app/components/calculator-app.js` - reusable calculator UI components and app bootstrap
- `app/components/calculator-page-renderer.js` - reusable renderer for config-driven calculator pages
- `app/bootstrap/calculator-page-bootstrap.js` - route-to-config bootstrap for calculator runtime
- `app/services/dashboard-storage-service.js` - reusable estimate storage service
- `app/services/pdf-generation-service.js` - reusable PDF generation abstraction
- `assets/` - images, icons, and logo files
- `calculators/` - modular calculator sections
- `docs/` - supporting documentation

## Getting started

Open `index.html` in a browser to view the starter app.

## Premium report purchase gate (Stripe)

This repository now includes a purchase-gated MVP for the Bathroom Remodel Blueprint report.

### What was added

- `bathroom-remodel-blueprint.html` - public working template source
- `server/protected/bathroom-remodel-blueprint-premium.html` - protected premium file served only after purchase
- `buy-bathroom-blueprint.html` - checkout entry page
- `purchase-success.html` - post-purchase confirmation page
- `premium-login.html` - returning-customer access page
- `server/index.js` - Node/Express server with Stripe Checkout, webhook processing, and entitlement checks
- `server/data/entitlements.json` - local entitlement store (created automatically)
- `package.json` - backend dependencies and scripts
- `.env.example` - required environment variables

### Local setup

1. Install dependencies:

	```bash
	npm install
	```

2. Create a `.env` file from `.env.example` and set values:

	- `STRIPE_SECRET_KEY`
	- `STRIPE_WEBHOOK_SECRET`
	- `BATHROOM_BLUEPRINT_PRICE_ID`
	- `BASE_URL` (default: `http://localhost:4242`)

3. Start the server:

	```bash
	npm start
	```

4. Open purchase page:

	- `http://localhost:4242/buy/bathroom-blueprint`

### Stripe webhook setup (required)

Use Stripe CLI in test mode:

```bash
stripe listen --forward-to localhost:4242/api/stripe/webhook
```

Copy the `whsec_...` value from Stripe CLI into `STRIPE_WEBHOOK_SECRET`.

### Access flow

1. Buyer opens `/buy/bathroom-blueprint`
2. Buyer pays with Stripe Checkout
3. Webhook receives `checkout.session.completed`
4. Server stores entitlement and issues access token
5. Buyer accesses premium report at `/premium/report/bathroom_blueprint`

### Security notes

- Premium report file is served through the backend route, not linked publicly.
- Access requires a server-issued token tied to a paid entitlement.
- Direct access to `/server/protected/*` is blocked.

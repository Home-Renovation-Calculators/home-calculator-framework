# Changelog

## 0.3.3 - Marketing and Calculator IA split
- Reorganized page architecture into two experiences without redesigning the calculator application
- Converted legacy redirect pages into full marketing project hub pages:
	- `bathroom-remodel.html`
	- `kitchen-remodel.html`
	- `roof-replacement.html`
	- `flooring-installation.html`
	- `deck-builder.html`
- Added required hub sections to each project page:
	- Hero
	- Project overview
	- Links to resources
	- Featured calculator CTA
	- Related guides
	- FAQ
	- Internal navigation
- Ensured calculator is no longer embedded in marketing hub pages; each hub now uses a prominent `Launch Calculator` button pointing to existing `calculator.html?calculator=<id>` routes
- Updated shared site navigation to separate Marketing Website pathways from Calculator Application pathways
- Preserved and reused existing calculator engine, pricing templates, definitions, and bootstrap architecture with no duplicated calculator logic

## 0.3.2 - Project Insights for estimate results
- Added a new `Project Insights` section to shared calculator estimate results without redesigning other application areas
- Implemented dynamic Budget Guidance recommendations based on selected scope and permit/material signals
- Added contextual Project Difficulty with explanation (`DIY Friendly`, `DIY With Experience`, `Professional Recommended`)
- Added calculator-specific Estimated Timeline ranges and adjusted complexity guidance
- Added project-type Return on Investment (ROI) ranges
- Added dynamic Planning Checklist items rendered in reusable card-based UI
- Styled insights with reusable cards and badges using existing design tokens in `style.css`

## 0.3.1 - Contractor quote comparison workflow
- Added a reusable contractor quote analysis service in `app/services/contractor-quote-analysis-service.js` for status classification and recommendations
- Enhanced project repository storage service with `updateProjectById()` for in-place project updates in localStorage
- Replaced single-quote calculator comparison with a multi-quote section including contractor, amount, optional notes, date received, status, and recommendation
- Added quote comparison table and recommendation rendering to `project-details.html` and `project-details.js`
- Persisted contractor quotes through the existing project storage service and project payload workflow using localStorage only
- Added reusable quote table and status styles in `style.css` while preserving the existing design system

## 0.3.0 - Report-style estimate results redesign
- Redesigned the shared calculator estimate section into a professional report layout across all calculators
- Added a three-point Estimated Project Cost view with highlighted Most Likely Cost and confidence indicator
- Replaced simple line-item output with card-based Estimated Cost Breakdown for materials, labor, plumbing, electrical, and permits/miscellaneous placeholder
- Added dynamic Project Summary generation from current user selections
- Added a Next Steps action block with Add To My Home, Download PDF, Print Estimate, and Start New Estimate
- Added project-specific Helpful Tips content and a professional planning disclaimer block
- Implemented the redesign through reusable shared components in `app/components/calculator-page-renderer.js`, `app/components/calculator-app.js`, and `style.css`

## 0.2.2 - Dashboard project details connection
- Enhanced My Home dashboard cards so clicking a project card opens the existing Project Details page
- Improved Project Details rendering to load calculator type, date created, estimate summary, cost breakdown, and notes directly from localStorage project data
- Kept existing Project Details quick actions for edit, PDF download, print, and delete

## 0.2.1 - Seamless Add To My Home workflow
- Added an `Add To My Home` action to calculator estimate results so each calculator can create a project and redirect to My Home
- Extended `app/services/projects-repository-service.js` with `saveProject()` for shared project persistence
- Wired `app/components/calculator-app.js` to build a complete project object (type, name, date, estimate values, cost breakdown, optional notes) and save through the existing repository service
- Updated `calculator.html` to load the projects repository service in the calculator runtime

## 0.2.0 - Project Details page
- Added `project-details.html` and `project-details.js` to display a single saved project with header metadata, estimate summary, notes, placeholders, and actions
- Added shared projects repository service in `app/services/projects-repository-service.js` with localStorage adapter and backend-ready resolver
- Linked recent projects on `dashboard.js` to open the new Project Details page
- Updated `style.css` with Project Details layouts, status badges, action buttons, and responsive behavior
- Updated `app/components/site-navigation.js` so Project Details is grouped under My Home

## 0.1.0 - Initial project structure
- Created base files: `index.html`, `style.css`, `script.js`
- Added project documentation files
- Added calculator directories and asset folders

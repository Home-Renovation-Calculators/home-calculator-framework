# HomeEstimateIQ WordPress Plugin Scaffold

This folder contains a shortcode plugin scaffold for embedding calculators in WordPress.

## 1) Files you already have

- homeestimateiq-calculators.php
- assets/js/wp-calculator-bootstrap.js

## 2) Copy required project assets

Copy these from the HomeEstimateIQ project into this plugin's assets folder:

- style.css -> assets/css/style.css
- app/config/pricing-templates.js -> assets/js/app/config/pricing-templates.js
- app/config/calculator-definitions.js -> assets/js/app/config/calculator-definitions.js
- app/core/calculator-engine.js -> assets/js/app/core/calculator-engine.js
- app/services/dashboard-storage-service.js -> assets/js/app/services/dashboard-storage-service.js
- app/services/projects-repository-service.js -> assets/js/app/services/projects-repository-service.js
- app/services/contractor-quote-analysis-service.js -> assets/js/app/services/contractor-quote-analysis-service.js
- app/services/pdf-generation-service.js -> assets/js/app/services/pdf-generation-service.js
- app/components/calculator-app.js -> assets/js/app/components/calculator-app.js
- app/components/calculator-page-renderer.js -> assets/js/app/components/calculator-page-renderer.js
- project-save.js -> assets/js/project-save.js

## 3) Install in WordPress

Copy the folder `homeestimateiq-calculators` into `wp-content/plugins/` on your WordPress site.

Activate the plugin in WP Admin.

## 4) Use shortcode

Use this shortcode on any page:

[heiq_calculator id="bathroom-remodel"]

You can switch calculators with the `id` value later.

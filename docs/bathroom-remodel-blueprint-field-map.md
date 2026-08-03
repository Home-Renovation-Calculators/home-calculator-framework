# Bathroom Remodel Blueprint Template Field Map

This document lists the dynamic template hooks in `bathroom-remodel-blueprint.html` so a future JavaScript binder can populate values without changing markup.

## Binding Rules

- `{{fieldName}}`: Text placeholder token in HTML content.
- `data-field="fieldName"`: Primary DOM target for text replacement.
- `data-width-field="fieldName"`: Numeric percent target for progress/bar widths.
- Progress width fields should be clamped to `0-100` before rendering.
- Currency/percent signs shown in markup should not be duplicated in bound values.

## Required Key Fields (Product Request)

- `projectCost`
- `timeline`
- `squareFootage`
- `finishLevel`
- `costBreakdown`
- `recommendedContingency`
- `roi`
- `projectComplexity`

## Core Text Fields (`data-field` and placeholder tokens)

- `homeownerNames`
- `propertyAddress`
- `reportDate`
- `projectCost`
- `timeline`
- `squareFootage`
- `finishLevel`
- `layoutStrategy`
- `projectComplexity`
- `projectComplexityNote`
- `budgetLow`
- `budgetHigh`
- `recommendedContingency`
- `bufferRecommendation`
- `timelineStages`
- `costBreakdown`
- `costBreakdownAction`
- `costBreakdownNote`
- `roi`
- `roiNote`
- `timelineAction`
- `costDriverAction`
- `checklistPhase1`
- `checklistPhase2`
- `checklistPhase3`
- `checklistAction`
- `week1Plan`
- `week2Plan`
- `meetingLog`
- `planningNotes`
- `contractorComparison`
- `contractorSelectionGuidance`
- `contractorAScore`
- `contractorBScore`
- `contractorCScore`
- `contractorANote`
- `contractorBNote`
- `contractorCNote`
- `budgetLowAssumption`
- `budgetTargetAssumption`
- `budgetHighAssumption`
- `estimatedStartDate`
- `materialLockDate`
- `scopeLockDate`
- `bidDecisionDate`
- `criticalMilestone`
- `primaryGoal1`
- `primaryGoal2`
- `primaryGoal3`
- `primaryGoal4`
- `riskWatch1`
- `riskWatch2`
- `riskWatch3`
- `notesAction`
- `materialPlanner`
- `savingsOpportunities`
- `savingsQualityGuardrail`
- `warrantyTracker`
- `warrantyOwnerAction`
- `finalPaymentGuidance`
- `finalWalkthroughChecklist`
- `executiveRecommendation`
- `launchReadinessRule`
- `controlLockEarly`
- `controlHoldFlexible`
- `controlRequireInBids`
- `controlChangePolicy`

## Ranked/Series Fields (`data-field`)

- `topCategory1Name` to `topCategory5Name`
- `topCategory1Cost` to `topCategory5Cost`
- `topCategory1Percent` to `topCategory5Percent`
- `driver1Name` to `driver5Name`
- `driver1ImpactLabel` to `driver5ImpactLabel`
- `driver1Percent` to `driver5Percent`
- `savingsScore1Label` to `savingsScore3Label`
- `savingsScore1Confidence` to `savingsScore3Confidence`
- `savingsScore1Percent` to `savingsScore3Percent`
- `actionItem1Label` to `actionItem3Label`
- `actionItem1Owner` to `actionItem3Owner`
- `actionItem1Percent` to `actionItem3Percent`
- `materialProgress1Label` to `materialProgress3Label`
- `materialProgress1Percent` to `materialProgress3Percent`
- `budgetCategory1Name` to `budgetCategory3Name`
- `budgetCategory1Percent` to `budgetCategory3Percent`

## Score/Percent Fields (`data-field`)

- `overallReadinessPercent`
- `scopeClarityPercent`
- `budgetConfidencePercent`
- `scheduleReadinessPercent`
- `phase1ReadinessPercent`
- `phase2ReadinessPercent`
- `phase3ReadinessPercent`
- `craftsmanshipPercent`
- `systemPerformancePercent`
- `documentationPercent`
- `laborWarrantyPercent`
- `productCoveragePercent`
- `warrantyDocumentationPercent`
- `budgetFitScore`
- `budgetFitScoreNote`
- `functionScore`
- `functionScoreNote`
- `budgetConfidenceCheckpoint`

## Width-Bound Fields (`data-width-field`)

- `scopeClarityPercent`
- `budgetConfidencePercent`
- `scheduleReadinessPercent`
- `budgetCategory1Percent`
- `budgetCategory2Percent`
- `budgetCategory3Percent`
- `topCategory1Percent`
- `topCategory2Percent`
- `topCategory3Percent`
- `topCategory4Percent`
- `topCategory5Percent`
- `driver1Percent`
- `driver2Percent`
- `driver3Percent`
- `driver4Percent`
- `driver5Percent`
- `savingsScore1Percent`
- `savingsScore2Percent`
- `savingsScore3Percent`
- `materialProgress1Percent`
- `materialProgress2Percent`
- `materialProgress3Percent`
- `phase1ReadinessPercent`
- `phase2ReadinessPercent`
- `phase3ReadinessPercent`
- `craftsmanshipPercent`
- `systemPerformancePercent`
- `documentationPercent`
- `laborWarrantyPercent`
- `productCoveragePercent`
- `warrantyDocumentationPercent`
- `actionItem1Percent`
- `actionItem2Percent`
- `actionItem3Percent`

## Binder Implementation Notes

- Preferred order for replacement:
  1. Set `data-field` values.
  2. Set `data-width-field` styles (`width: NN%`).
  3. Optional fallback token replacement for any unresolved `{{fieldName}}` text nodes.
- If a value is missing, leave token text in place during development to expose mapping gaps.
- For production exports, replace missing values with empty strings or explicit "Not provided" labels.

# Bathroom Remodel Blueprint: Calculator Data Mapping

## Scope

This document maps the current Bathroom Remodel calculator data model to the Bathroom Remodel Blueprint report fields and sections.

- Goal: identify every blueprint field that can be populated from existing calculator inputs, computed outputs, and saved project data.
- Constraint: no calculator changes are made here.
- Output: section-by-section mapping plus recommended new calculator fields for current gaps.

## Current Data Model Inventory

### A. Calculator Inputs (existing form fields)

- bathroom-size
- project-type
- timeline
- state
- zip-code
- shower-type
- vanity-style
- fixture-count
- flooring
- wall-finishes
- notes

### B. Computed Estimate Outputs (existing engine/runtime)

- estimate.low.total
- estimate.average.total
- estimate.high.total
- estimate.average.breakdown.materials
- estimate.average.breakdown.labor
- estimate.average.breakdown.plumbing
- estimate.average.breakdown.electrical
- estimate.average.breakdown.permits
- confidence level signal (derived from estimate spread)

### C. Existing Derived Insights (existing runtime logic)

- complexity.level
- complexity.reason
- timeline (derived fallback string)
- roi (calculator-level benchmark)
- roiNarrative
- budgetGuidance (array)
- costDrivers (up to 5)
- waysToSave (up to 5)
- timelineStages (array)
- checklist (array)
- contractorQuestions (array)
- faqItems (array)

### D. Existing Quote/Saved Data (optional, when user has saved/entered it)

- contractorQuotes[]: contractorName, quoteAmount, notes, dateReceived, statusLabel, differenceFromAverage, recommendation
- project metadata: savedAt/dateCreated, projectName, estimate range strings, formSnapshot
- project-save modal fields: emailAddress, projectName, userNotes

## Mapping Method

- Direct: can populate from existing fields with no new data collection.
- Derived: can populate with deterministic transformation from existing model.
- Missing: cannot be reliably populated today; requires new calculator fields.

## Section Mapping (Blueprint -> Calculator Model)

## 1) cover-page (Bathroom Remodel Blueprint)

Blueprint fields:
- homeownerNames -> Missing
- propertyAddress -> Missing
- reportDate -> Direct: current date (savedAt/dateCreated or runtime date)
- projectCost -> Direct: estimate.average.total
- budgetLow -> Direct: estimate.low.total
- budgetHigh -> Direct: estimate.high.total
- timeline -> Direct/Derived: use input timeline, fallback to derived insights timeline
- squareFootage -> Derived: map bathroom-size bucket to range text
- layoutStrategy -> Derived: infer from shower-type + vanity-style + notes
- finishLevel -> Derived: map project-type (Refresh/Full remodel/Luxury renovation)
- overallReadinessPercent -> Derived: readiness heuristic from completion + complexity
- scopeClarityPercent -> Derived: completeness of scope inputs
- budgetConfidencePercent -> Derived: from estimate spread/confidence level
- scheduleReadinessPercent -> Derived: timeline presence + scope complexity

Width fields:
- scopeClarityPercent -> Derived
- budgetConfidencePercent -> Derived
- scheduleReadinessPercent -> Derived

## 2) executive-summary

Blueprint fields:
- budgetFitScore -> Derived: score from budget spread, selected scope, and quote alignment
- budgetFitScoreNote -> Derived
- functionScore -> Derived: rule-based score from fixture-count + scope selections
- functionScoreNote -> Derived
- projectComplexity -> Direct/Derived: complexity.level
- projectComplexityNote -> Direct/Derived: complexity.reason
- roi -> Direct/Derived: insights.roi
- roiNote -> Direct/Derived: insights.roiNarrative
- primaryGoal1/2/3/4 -> Derived: prioritize from selections + notes
- riskWatch1/2/3 -> Derived: from permit needs, complexity, and premium signals
- executiveRecommendation -> Derived: summary synthesis from above metrics

## 3) estimated-budget

Blueprint fields:
- projectCost -> Direct: estimate.average.total
- budgetLow -> Direct: estimate.low.total
- budgetHigh -> Direct: estimate.high.total
- recommendedContingency -> Derived: existing contingency guidance logic (10-20% rule)
- budgetLowAssumption -> Derived
- budgetTargetAssumption -> Derived
- budgetHighAssumption -> Derived
- budgetConfidenceCheckpoint -> Derived: from confidence level + contingency guidance
- budgetCategory1Name/2Name/3Name -> Derived: top 3 categories from estimate breakdown
- budgetCategory1Percent/2Percent/3Percent -> Derived: percent shares from estimate breakdown

Width fields:
- budgetCategory1Percent
- budgetCategory2Percent
- budgetCategory3Percent
(all Derived)

## 4) cost-breakdown

Blueprint fields:
- projectCost -> Direct
- costBreakdown -> Direct/Derived: generate table rows from category breakdown
- topCategory1Name..topCategory5Name -> Derived: ranked categories by value
- topCategory1Cost..topCategory5Cost -> Derived
- topCategory1Percent..topCategory5Percent -> Derived
- costBreakdownNote -> Derived: explanatory narrative from distribution
- costBreakdownAction -> Derived: action guidance text

Width fields:
- topCategory1Percent..topCategory5Percent (Derived)

## 5) cost-drivers (Biggest Cost Drivers)

Blueprint fields:
- driver1Name..driver5Name -> Direct/Derived from insights.costDrivers[]
- driver1ImpactLabel..driver5ImpactLabel -> Direct/Derived from insights.costDrivers[].impact
- driver1Percent..driver5Percent -> Derived: normalize driver impact into percent scale
- controlLockEarly -> Derived: static/templated control policy line
- controlHoldFlexible -> Derived
- controlRequireInBids -> Derived
- controlChangePolicy -> Derived
- costDriverAction -> Derived: consolidated action from top driver

Width fields:
- driver1Percent..driver5Percent (Derived)

## 6) savings-opportunities

Blueprint fields:
- savingsOpportunities -> Direct/Derived from insights.waysToSave[]
- savingsQualityGuardrail -> Derived
- savingsScore1Label/2Label/3Label -> Derived: top 3 savings opportunities
- savingsScore1Confidence/2Confidence/3Confidence -> Derived: heuristic confidence label
- savingsScore1Percent/2Percent/3Percent -> Derived: confidence percent mapping

Width fields:
- savingsScore1Percent
- savingsScore2Percent
- savingsScore3Percent
(all Derived)

## 7) timeline

Blueprint fields:
- timeline -> Direct/Derived: input timeline first, fallback derived range
- timelineStages -> Direct/Derived: insights.timelineStages
- bufferRecommendation -> Derived: from contingency + complexity
- criticalMilestone -> Derived: from permit/material risk rules
- timelineAction -> Derived

## 8) contractor-comparison

Blueprint fields:
- contractorAScore/BScore/CScore -> Derived: score from quote vs expected range + completeness
- contractorANote/BNote/CNote -> Direct/Derived from quote notes/status
- contractorComparison -> Derived summary of top three quotes
- contractorSelectionGuidance -> Derived recommendation

Coverage note:
- Population is possible only when contractorQuotes exist. Otherwise use placeholder/fallback narrative.

## 9) material-planner

Blueprint fields:
- materialPlanner -> Derived from finish selections and scope
- materialLockDate -> Missing
- materialProgress1Label/2Label/3Label -> Derived labels
- materialProgress1Percent/2Percent/3Percent -> Derived readiness heuristics

Width fields:
- materialProgress1Percent
- materialProgress2Percent
- materialProgress3Percent
(all Derived)

## 10) project-checklist

Blueprint fields:
- checklistPhase1/2/3 -> Direct/Derived from insights.checklist (partitioned)
- checklistAction -> Derived
- phase1ReadinessPercent/2ReadinessPercent/3ReadinessPercent -> Derived from checklist completion model

Width fields:
- phase1ReadinessPercent
- phase2ReadinessPercent
- phase3ReadinessPercent
(all Derived)

## 11) final-walkthrough

Blueprint fields:
- finalPaymentGuidance -> Derived static + scope-aware language
- finalWalkthroughChecklist -> Derived from checklist templates
- craftsmanshipPercent -> Missing
- systemPerformancePercent -> Missing
- documentationPercent -> Missing

Width fields:
- craftsmanshipPercent -> Missing
- systemPerformancePercent -> Missing
- documentationPercent -> Missing

## 12) warranty-tracker

Blueprint fields:
- warrantyTracker -> Missing
- warrantyOwnerAction -> Missing
- laborWarrantyPercent -> Missing
- productCoveragePercent -> Missing
- warrantyDocumentationPercent -> Missing

Width fields:
- laborWarrantyPercent -> Missing
- productCoveragePercent -> Missing
- warrantyDocumentationPercent -> Missing

## 13) project-notes

Blueprint fields:
- meetingLog -> Missing
- planningNotes -> Direct/Derived from notes and userNotes
- notesAction -> Derived
- actionItem1Label/2Label/3Label -> Derived from notes + risk/cost outputs
- actionItem1Owner/2Owner/3Owner -> Missing
- actionItem1Percent/2Percent/3Percent -> Derived only if owner/status exists; otherwise Missing quality

Width fields:
- actionItem1Percent
- actionItem2Percent
- actionItem3Percent
(Partially Derived; higher quality requires new task-tracking fields)

## 14) next-steps

Blueprint fields:
- scopeLockDate -> Missing
- bidDecisionDate -> Missing
- estimatedStartDate -> Missing
- week1Plan -> Derived
- week2Plan -> Derived
- launchReadinessRule -> Derived

## Crosswalk: Calculator Inputs -> Blueprint Sections

- bathroom-size -> cover-page (squareFootage), executive-summary (projectComplexity), estimated-budget (assumptions), timeline
- project-type -> cover-page (finishLevel), executive-summary (complexity/risk), estimated-budget (assumptions), savings-opportunities
- timeline -> cover-page, timeline
- state + zip-code -> estimated-budget assumptions, executive-summary risk/cost context
- shower-type -> cover-page (layoutStrategy), executive-summary complexity, cost-drivers
- vanity-style -> cover-page (layoutStrategy), cost-drivers
- fixture-count -> executive-summary (functionScore), complexity/risk
- flooring -> cost-drivers, material-planner
- wall-finishes -> cost-drivers, material-planner
- notes -> project-notes, executive-summary recommendation, action items

## Field Coverage Summary

Directly populated now (no new collection):
- Core budget outputs: projectCost, budgetLow, budgetHigh
- Timing baseline: timeline (if entered)
- ROI baseline: roi, roiNote
- Cost breakdown structures: category costs and shares
- Quote comparison block: when contractor quotes are entered
- reportDate

Derived from existing model (rules/transformations needed, but no new inputs required):
- Most score/percent visuals
- Cost-driver and savings narratives
- Checklist and timeline stage content
- Complexity and recommendation narratives

Missing today (requires new calculator fields for reliable population):
- homeownerNames, propertyAddress
- precise squareFootage (numeric)
- key milestone dates: materialLockDate, scopeLockDate, bidDecisionDate, estimatedStartDate
- quality closeout metrics: craftsmanshipPercent, systemPerformancePercent, documentationPercent
- warranty-tracker data and coverage percentages
- meetingLog and explicit action owners/status tracking

## Recommended New Calculator Fields (Do Not Implement Yet)

Priority 1: identity and project context
- homeowner-names (text)
- property-address-line1/city/state/zip (structured)
- bathroom-square-footage (number)

Priority 2: schedule and procurement
- scope-lock-date (date)
- bid-decision-date (date)
- estimated-start-date (date)
- material-lock-date (date)

Priority 3: contractor decision quality
- quote-includes-permits (boolean)
- quote-includes-waterproofing-spec (boolean)
- quote-change-order-policy (select)
- quote-warranty-labor-years (number)
- quote-warranty-product-years (number)

Priority 4: closeout and warranty reporting
- craftsmanship-rating (1-100 or 1-5)
- system-performance-rating (1-100 or 1-5)
- documentation-completeness-rating (1-100 or 1-5)
- warranty-document-uploaded (boolean)
- warranty-owner (text)

Priority 5: execution notes and accountability
- meeting-log (repeatable entries)
- action-items[] with label, owner, due-date, completion-percent
- final-walkthrough-checklist[] with status

## Practical Binding Order (for future report population)

1. Populate direct fields from formSnapshot, estimateValues, costBreakdown, and contractorQuotes.
2. Apply deterministic derived rules for narrative/score/percent fields.
3. Leave unresolved Missing fields as explicit placeholders until new calculator inputs exist.

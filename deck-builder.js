(function routeDeckCalculator(windowObject) {
  if (!windowObject.location.pathname.endsWith("deck-builder.html")) {
    return;
  }

  windowObject.location.replace("calculator.html?calculator=deck-builder");
})(window);

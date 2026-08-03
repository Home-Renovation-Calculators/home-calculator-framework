(function routeRoofCalculator(windowObject) {
  if (!windowObject.location.pathname.endsWith("roof-replacement.html")) {
    return;
  }

  windowObject.location.replace("calculator.html?calculator=roof-replacement");
})(window);

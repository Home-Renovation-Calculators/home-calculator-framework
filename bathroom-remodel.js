(function routeBathroomCalculator(windowObject) {
  if (!windowObject.location.pathname.endsWith("bathroom-remodel.html")) {
    return;
  }

  windowObject.location.replace("calculator.html?calculator=bathroom-remodel");
})(window);

(function routeKitchenCalculator(windowObject) {
  if (!windowObject.location.pathname.endsWith("kitchen-remodel.html")) {
    return;
  }

  windowObject.location.replace("calculator.html?calculator=kitchen-remodel");
})(window);

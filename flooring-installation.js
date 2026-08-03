(function routeFlooringCalculator(windowObject) {
  if (!windowObject.location.pathname.endsWith("flooring-installation.html")) {
    return;
  }

  windowObject.location.replace("calculator.html?calculator=flooring-installation");
})(window);

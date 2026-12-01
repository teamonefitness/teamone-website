// Keeps "years in business" and the footer year up to date. Team One started in July 2012.
(function () {
  var now = new Date();
  var years = now.getFullYear() - 2012 - (now.getMonth() < 6 ? 1 : 0);
  document.querySelectorAll('[data-years]').forEach(function (el) { el.textContent = years; });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = now.getFullYear(); });
})();

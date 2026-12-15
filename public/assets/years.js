// Keeps "years in business" and the footer year up to date. Team One started in July 2012.
(function () {
  var now = new Date();
  var years = now.getFullYear() - 2012 - (now.getMonth() < 6 ? 1 : 0);
  document.querySelectorAll('[data-years]').forEach(function (el) { el.textContent = years; });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = now.getFullYear(); });
})();

// Christmas break strip at the top of every page. Shows until the end of Sunday 3 January 2027 (Sydney time), then hides by itself.
(function () {
  var END = Date.parse('2027-01-04T00:00:00+11:00');
  if (Date.now() >= END || !document.body) return;
  var css = document.createElement('style');
  css.textContent = '.xmas-strip{background:#F68E1F;color:#111;font-size:14.5px;line-height:1.45;text-align:center;padding:10px 16px;position:relative;z-index:21}' +
    '.xmas-strip b{font-weight:700}.xmas-strip a{color:#111;font-weight:700;text-decoration:underline;text-underline-offset:2px}.xmas-strip .dot{margin:0 8px;opacity:.6}' +
    '@media(max-width:600px){.xmas-strip{font-size:13.5px;padding:9px 14px}.xmas-strip .dot{display:none}.xmas-strip .l2{display:block}}';
  document.head.appendChild(css);
  var d = document.createElement('div');
  d.className = 'xmas-strip';
  d.setAttribute('role', 'note');
  d.innerHTML = '<b>Christmas break:</b> last session is our Christmas workout, Sat 19 Dec, 8 to 8:45am' +
    '<span class="dot">·</span><a class="l2" href="/christmas-workout/">Bringing a friend to it? Register them free →</a>' +
    '<span class="dot">·</span><span class="l2">Classes are back <b>Monday 4 January</b>.</span>';
  document.body.insertBefore(d, document.body.firstChild);
})();

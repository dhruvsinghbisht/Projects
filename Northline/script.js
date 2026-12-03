(function () {
  var b = document.querySelector(".burger"), l = document.getElementById("links");
  function menu(o) { l.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); b.setAttribute("aria-label", o ? "Close navigation" : "Open navigation"); b.textContent = o ? "×" : "☰"; }
  b.addEventListener("click", function () { menu(!l.classList.contains("open")); });
  l.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
  var tabs = [].slice.call(document.querySelectorAll(".tab"));
  function pick(t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }); }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t); });
    t.addEventListener("keydown", function (ev) {
      var d = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
      if (d) { ev.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); }
    });
  });
  document.getElementById("send").addEventListener("click", function () {
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var body = "Name: " + v("n") + "\nEmail: " + v("e") + "\nNeed: " + v("k") + "\n\n" + v("m");
    window.location.href = "mailto:hello@northline.studio?subject=" + encodeURIComponent("New project enquiry") + "&body=" + encodeURIComponent(body);
  });
})();

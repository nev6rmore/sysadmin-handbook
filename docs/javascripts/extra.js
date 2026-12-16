(function () {
  var bar = document.createElement("div");
  bar.id = "read-progress";

  function mount() {
    if (!document.getElementById("read-progress")) {
      document.body.appendChild(bar);
    }
  }
  if (document.body) {
    mount();
  } else {
    document.addEventListener("DOMContentLoaded", mount);
  }

  function update() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = p + "%";
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  if (typeof document$ !== "undefined") {
    document$.subscribe(update);
  }
})();

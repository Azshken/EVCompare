(function () {
  var script = document.currentScript;
  if (!script) return;

  var car = script.getAttribute("data-car") || "";
  var km = script.getAttribute("data-km") || "18000";
  var width = script.getAttribute("data-width") || "100%";
  var height = script.getAttribute("data-height") || "220";

  var base = script.src.replace(/\/embed\.js.*$/, "");
  var src = base + "/embed?km=" + encodeURIComponent(km);
  if (car) src += "&car=" + encodeURIComponent(car);

  var iframe = document.createElement("iframe");
  iframe.src = src;
  iframe.title = "EVCompare";
  iframe.style.cssText =
    "width:" + width + ";height:" + height + "px;border:0;border-radius:12px;max-width:100%;";
  iframe.loading = "lazy";

  script.parentNode.insertBefore(iframe, script.nextSibling);
})();

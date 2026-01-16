self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("volei-cache").then(cache =>
      cache.addAll([
        "./",
        "./index.html",
        "./style.css",
        "./script.js"
      ])
    )
  );
});

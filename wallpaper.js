(() => {
  let lastGeometry = "";

  function updateWallpaperPosition() {
    if (document.hidden) return;
    const { outerWidth, outerHeight, innerWidth, innerHeight, screenX, screenY, screen } = window;
    const { width: screenWidth, height: screenHeight, availLeft: screenLeft } = screen;

    // Vivaldi can report zero geometry while a tab loads.
    if (screenWidth <= 0 || screenHeight <= 0 || outerWidth <= 0 || outerHeight <= 0) return;
    const geometry = [screenWidth, screenHeight, screenLeft, outerWidth, outerHeight,
      innerWidth, innerHeight, screenX, screenY].join(",");
    if (geometry === lastGeometry) return;
    lastGeometry = geometry;

    // Match a centered desktop wallpaper using the image's 16:9 aspect ratio.
    const wallpaperWidth = Math.max(screenWidth, screenHeight * 16 / 9);
    const wallpaperHeight = wallpaperWidth * 9 / 16;
    const style = document.documentElement.style;
    const width = `${wallpaperWidth}px`;
    if (style.getPropertyValue("--cgh-wallpaper-width") !== width)
      style.setProperty("--cgh-wallpaper-width", width);

    // Account for the frame between the outer window and the page viewport.
    // Taking the smaller gap avoids treating a docked sidebar as a huge border.
    const frameHeight = outerHeight - innerHeight;
    const border = Math.max(0, Math.min((outerWidth - innerWidth) / 2, frameHeight / 2, 12));
    const topInset = Math.max(0, frameHeight - border);
    let viewportLeft = screenX - (screenLeft ?? 0) + border;
    const splitTolerance = 12;
    if (Math.abs(outerWidth - screenWidth * 2 / 3) <= splitTolerance) {
      viewportLeft = 0;
    } else if (Math.abs(outerWidth - screenWidth / 3) <= splitTolerance) {
      viewportLeft = screenWidth - innerWidth;
    }
    const x = (screenWidth - wallpaperWidth) / 2 - viewportLeft;
    const y = (screenHeight - wallpaperHeight) / 2 - (screenY + topInset);
    const position = `${x}px ${y}px`;
    if (style.getPropertyValue("--cgh-wallpaper-position") !== position)
      style.setProperty("--cgh-wallpaper-position", position);
  }

  function initializeWallpaper() {
    // Content-script CSS resolves relative image URLs against the host page.
    // Use the extension URL so every supported site loads the bundled image.
    document.documentElement.style.setProperty(
      "--cgh-wallpaper-image",
      `url("${chrome.runtime.getURL("tahoe-day.jpg")}")`,
    );
    window.addEventListener("resize", updateWallpaperPosition);
    window.addEventListener("pageshow", updateWallpaperPosition);
    window.addEventListener("focus", updateWallpaperPosition);
    document.addEventListener("visibilitychange", updateWallpaperPosition);
    updateWallpaperPosition();
  }

  if (document.documentElement) {
    initializeWallpaper();
  } else {
    // document_start can precede <html>. Initialize as soon as it appears,
    // without waiting for the entire page to finish parsing.
    const observer = new MutationObserver(() => {
      if (!document.documentElement) return;
      observer.disconnect();
      initializeWallpaper();
    });
    observer.observe(document, { childList: true });
  }
})();

(() => {
  const dialog = document.getElementById("intro-dialog");
  const video = document.getElementById("intro-video");
  const open = document.getElementById("intro-open");
  if (!dialog || !video || !open) return;

  open.addEventListener("click", () => {
    dialog.showModal();
    video.currentTime = 0;
    video.play().catch(() => {}); // the player's own controls stay available
  });

  document.getElementById("intro-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => video.pause()); // also fires for Escape
})();

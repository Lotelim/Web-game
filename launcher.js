document.addEventListener("DOMContentLoaded", () => {
  const navButtons = document.querySelectorAll(".nav-btn");
  const playButtons = document.querySelectorAll(".play-btn");

  function goTo(target) {
    window.location.href = target;
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      navButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      goTo(btn.dataset.target);
    });
  });

  playButtons.forEach((btn) => {
    btn.addEventListener("click", () => goTo(btn.dataset.target));
  });
});

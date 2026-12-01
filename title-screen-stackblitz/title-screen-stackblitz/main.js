// Decorative embers only. The menu is intentionally static and non-interactive.
const emberLayer = document.querySelector(".embers");

for (let i = 0; i < 6; i += 1) {
  const ember = document.createElement("span");
  ember.className = "ember";
  ember.style.left = `${(i * 37 + 11) % 100}%`;
  ember.style.animationDelay = `${(i * 1.7) % 12}s`;
  ember.style.animationDuration = `${11 + (i % 5) * 2.3}s`;
  ember.style.opacity = `${0.4 + (i % 3) * 0.2}`;
  emberLayer.append(ember);
}

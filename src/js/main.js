/* ============================================================
   CANCELLED — Main JavaScript
   main.js
   ============================================================ */

/* ============================================================
   NAVBAR SCROLL EFFECT — Smooth interpolation
   
   The old approach was a binary class toggle at 50px.
   That created a jarring jump because CSS transition was 
   animating between two very different opacity values.
   
   This approach replaces the toggle entirely. Instead of 
   two discrete states, the navbar background is a continuous 
   function of scroll position — it updates on every frame.
   
   HOW IT WORKS:
   
   lerp(a, b, t) — Linear interpolation.
     Returns a value between a and b based on t (0 to 1).
     t=0 returns a, t=1 returns b, t=0.5 returns midpoint.
     This is the core of smooth transitions everywhere in 
     gamedev, animation, and UI engineering.
   
   progress — how far through the scroll zone we are.
     Scrolled 0px   → progress = 0 (fully transparent glass)
     Scrolled 200px → progress = 1 (fully frosted glass)
     Scrolled 100px → progress = 0.5 (halfway between both)
     
   requestAnimationFrame — batches the DOM update to the 
     browser's next paint cycle. Without this, heavy scroll 
     listeners can cause jank. The rafPending flag ensures 
     we only queue one frame at a time.
   ============================================================ */

const navbar = document.getElementById("navbar");
let rafPending = false;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function updateNavbar() {
  // Clamp progress to 0–1 over the first 200px of scroll
  const progress = Math.min(window.scrollY / 200, 1);

  // Interpolate the two gradient stop opacities.
  // At rest  (progress=0): rgba(..., 0.22) → rgba(..., 0.06) — almost transparent
  // Scrolled (progress=1): rgba(..., 0.65) → rgba(..., 0.42) — frosted
  const gradStart = lerp(0.22, 0.65, progress).toFixed(2);
  const gradEnd = lerp(0.06, 0.42, progress).toFixed(2);

  navbar.style.background = `linear-gradient(135deg, rgba(255,255,255,${gradStart}) 0%, rgba(255,255,255,${gradEnd}) 100%)`;

  // Toggle .scrolled class for the CSS box-shadow deepening.
  // This is separate from the background — CSS transition (0.5s)
  // handles the shadow change smoothly on its own.
  if (window.scrollY > 150) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  rafPending = false;
}

window.addEventListener(
  "scroll",
  () => {
    // Only queue a new frame if one isn't already queued
    if (!rafPending) {
      requestAnimationFrame(updateNavbar);
      rafPending = true;
    }
  },
  { passive: true },
);
// passive: true tells the browser this listener won't call
// preventDefault() — allows the browser to scroll immediately
// without waiting for the JS to finish.

// Run once on load so the navbar is correct on page refresh mid-scroll
updateNavbar();

/* ============================================================
   NOTE: IntersectionObserver scroll animations have been 
   removed for now since the sections they targeted 
   (product grid, lookbook, story) no longer exist in the HTML.
   
   They'll be added back as those sections are built out.
   ============================================================ */

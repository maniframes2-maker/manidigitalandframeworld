/* ============================================
   AURELINE FRAMES — site interactivity
   ============================================ */

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- mobile nav ---------- */
const navToggle = document.getElementById("navToggle");
const header = document.querySelector(".site-header");
navToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(a =>
  a.addEventListener("click", () => header.classList.remove("open"))
);

/* ---------- mitre joint reveal on scroll ---------- */
const miterSvg = document.getElementById("miterSvg");
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      miterSvg.classList.add("joined");
      io.disconnect();
    }
  });
}, { threshold: 0.5 });
io.observe(miterSvg);

/* ============================================
   Shared: draw a generated "sample photograph"
   (no external images — a simple layered
   landscape drawn straight on canvas)
   ============================================ */
function drawSamplePhoto(ctx, x, y, w, h) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, "#EFD9A8");
  grad.addColorStop(0.45, "#E7B978");
  grad.addColorStop(1, "#8FA97C");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // sun
  ctx.beginPath();
  ctx.arc(x + w * 0.28, y + h * 0.32, w * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = "#FBEFD3";
  ctx.fill();

  // distant ridge
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.55);
  ctx.lineTo(x + w * 0.3, y + h * 0.42);
  ctx.lineTo(x + w * 0.55, y + h * 0.52);
  ctx.lineTo(x + w * 0.8, y + h * 0.4);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = "#6E7C53";
  ctx.fill();

  // foreground ridge
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.72);
  ctx.lineTo(x + w * 0.4, y + h * 0.6);
  ctx.lineTo(x + w * 0.7, y + h * 0.74);
  ctx.lineTo(x + w, y + h * 0.64);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = "#4B5A3A";
  ctx.fill();
}

/* ============================================
   Hero canvas — static framed sample photo
   ============================================ */
(function heroCanvas() {
  const canvas = document.getElementById("heroCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const frameW = 26;

  ctx.clearRect(0, 0, W, H);

  // frame
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#D4AF6A");
  g.addColorStop(0.5, "#8C6A3D");
  g.addColorStop(1, "#B8935A");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // mat
  ctx.fillStyle = "#F7F3EA";
  ctx.fillRect(frameW, frameW, W - frameW * 2, H - frameW * 2);

  const matW = 34;
  const px = frameW + matW, py = frameW + matW;
  const pw = W - px * 2, ph = H - py * 2;
  drawSamplePhoto(ctx, px, py, pw, ph);

  // subtle inner shadow line
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
})();

/* ============================================
   Interactive "Design Your Frame" tool
   ============================================ */
(function designTool() {
  const canvas = document.getElementById("designCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;

  const state = {
    mouldingColor: "#B8935A",
    mouldingWidth: 26,
    matColor: "#F7F3EA",
    matWidth: 34,
  };

  function shade(hex, amt) {
    const num = parseInt(hex.replace("#", ""), 16);
    let r = (num >> 16) + amt, g = ((num >> 8) & 0xff) + amt, b = (num & 0xff) + amt;
    r = Math.max(Math.min(255, r), 0);
    g = Math.max(Math.min(255, g), 0);
    b = Math.max(Math.min(255, b), 0);
    return `rgb(${r},${g},${b})`;
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    const fw = state.mouldingWidth;

    // moulding — gradient for a gilded/lacquered feel, corner mitre lines
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, shade(state.mouldingColor, 35));
    grad.addColorStop(0.5, state.mouldingColor);
    grad.addColorStop(1, shade(state.mouldingColor, -25));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // mitre corner guide lines
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(fw, fw);
    ctx.moveTo(W, 0); ctx.lineTo(W - fw, fw);
    ctx.moveTo(0, H); ctx.lineTo(fw, H - fw);
    ctx.moveTo(W, H); ctx.lineTo(W - fw, H - fw);
    ctx.stroke();

    // interior (mat + photo, or straight to photo)
    const innerX = fw, innerY = fw, innerW = W - fw * 2, innerH = H - fw * 2;

    if (state.matColor === "none") {
      drawSamplePhoto(ctx, innerX, innerY, innerW, innerH);
    } else {
      ctx.fillStyle = state.matColor;
      ctx.fillRect(innerX, innerY, innerW, innerH);
      const mw = state.matWidth;
      const px = innerX + mw, py = innerY + mw;
      const pw = innerW - mw * 2, ph = innerH - mw * 2;
      if (pw > 10 && ph > 10) {
        drawSamplePhoto(ctx, px, py, pw, ph);
        ctx.strokeStyle = "rgba(0,0,0,0.12)";
        ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      }
    }

    // outer edge
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }

  function wireSwatches(containerId, labelId, key) {
    const container = document.getElementById(containerId);
    const label = document.getElementById(labelId);
    container.querySelectorAll(".swatch").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".swatch").forEach(b => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        state[key] = btn.dataset.color;
        label.textContent = btn.dataset.name;
        render();
      });
    });
  }

  wireSwatches("mouldingSwatches", "mouldingLabel", "mouldingColor");
  wireSwatches("matSwatches", "matLabel", "matColor");

  document.getElementById("widthRange").addEventListener("input", (e) => {
    state.mouldingWidth = Number(e.target.value);
    render();
  });
  document.getElementById("matRange").addEventListener("input", (e) => {
    state.matWidth = Number(e.target.value);
    render();
  });

  render();
})();

/* ============================================
   Scroll reveal for service cards
   ============================================ */
(function revealCards() {
  const cards = document.querySelectorAll(".service-card");
  cards.forEach(c => { c.style.opacity = 0; c.style.transform = "translateY(14px)"; c.style.transition = "opacity .5s ease, transform .5s ease"; });
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = 1;
          entry.target.style.transform = "translateY(0)";
        }, i * 60);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  cards.forEach(c => obs.observe(c));
})();

/* ============================================
   Contact form — posts to the Flask backend
   ============================================ */
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.textContent = "";
  status.className = "form-status";

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    message: form.message.value.trim(),
  };

  if (!payload.name || !payload.email || !payload.message) {
    status.textContent = "Please fill in your name, email, and message.";
    status.classList.add("err");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      status.textContent = "Thanks — we'll be in touch within one business day.";
      status.classList.add("ok");
      form.reset();
    } else {
      throw new Error(data.error || "Something went wrong.");
    }
  } catch (err) {
    status.textContent = "Couldn't send that just now — please call or email us directly.";
    status.classList.add("err");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Inquiry";
  }
});

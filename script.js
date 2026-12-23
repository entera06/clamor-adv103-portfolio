const pages = [...document.querySelectorAll(".page")];
const count = document.querySelector("#count");
const fill = document.querySelector("#fill");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
const dialog = document.querySelector("#toc");
const list = document.querySelector("#toclist");
const book = document.querySelector("#book");

let current = 0;

const names = [
  "Cover",
  "Student Profile",
  "Introduction",
  "Day 1 — Lapu-Lapu Shrine",
  "Day 1 — Mariosoft Solutions",
  "Day 1 — CubeWorks & Bai Hotel",
  "Day 2 — RIVAN IT",
  "Day 2 — Mata Technologies",
  "Day 2 — Anjo World",
  "Day 3 — Sansan",
  "Day 3 — Culture & Heritage",
  "Day 3 — Science & Homebound",
  "Overall Reflection",
  "Closing"
];

pages.forEach((page, index) => {
  page.setAttribute("aria-hidden", index === 0 ? "false" : "true");
  page.inert = index !== 0;
});

function applyStack() {
  pages.forEach((page, index) => {
    if (index < current) {
      page.style.zIndex = index + 1;
    } else if (index === current) {
      page.style.zIndex = pages.length + 1;
    } else {
      page.style.zIndex = pages.length - index;
    }
  });
}

function updateUI() {
  const pageNumber = current + 1;
  count.textContent = `${String(pageNumber).padStart(2, "0")} / ${String(pages.length).padStart(2, "0")}`;
  fill.style.width = `${current / (pages.length - 1) * 100}%`;
  prev.disabled = current === 0;
  next.disabled = current === pages.length - 1;

  pages.forEach((page, index) => {
    page.setAttribute("aria-hidden", index === current ? "false" : "true");
    page.inert = index !== current;
  });

  list.querySelectorAll("button").forEach((button, index) => {
    if (index === current) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

function finishTurn(page) {
  page.classList.remove("turning");
  applyStack();
}

function animateTurn(page, direction) {
  page.style.zIndex = pages.length + 2;
  page.classList.add("turning");

  const forward = direction === "forward";
  const from = forward ? "rotateY(0deg)" : "rotateY(-180deg)";
  const to = forward ? "rotateY(-180deg)" : "rotateY(0deg)";

  if (typeof page.animate === "function") {
    const previousTransition = page.style.transition;
    page.style.transition = "none";

    const animation = page.animate(
      [
        { transform: from, boxShadow: "0 8px 18px rgba(36,50,59,.16)" },
        { transform: to, boxShadow: "-26px 12px 34px rgba(36,50,59,.24)" }
      ],
      {
        duration: 820,
        easing: "cubic-bezier(.2,.65,.25,1)",
        fill: "forwards"
      }
    );

    animation.onfinish = () => {
      page.classList.toggle("flipped", forward);
      page.style.transition = previousTransition;
      animation.cancel();
      finishTurn(page);
    };
  } else {
    page.getBoundingClientRect();
    page.classList.toggle("flipped", forward);

    const onEnd = (event) => {
      if (event.propertyName !== "transform") return;
      page.removeEventListener("transitionend", onEnd);
      finishTurn(page);
    };

    page.addEventListener("transitionend", onEnd);
  }
}

function forward() {
  if (current >= pages.length - 1) return;

  const page = pages[current];
  animateTurn(page, "forward");
  current += 1;
  updateUI();
}

function back() {
  if (current <= 0) return;

  current -= 1;
  animateTurn(pages[current], "back");
  updateUI();
}

function goTo(index) {
  const target = Math.max(0, Math.min(index, pages.length - 1));
  if (target === current) return;

  current = target;
  pages.forEach((page, pageIndex) => {
    page.classList.toggle("flipped", pageIndex < current);
    page.classList.remove("turning");
  });
  applyStack();
  updateUI();
}

next.addEventListener("click", forward);
prev.addEventListener("click", back);

document.querySelectorAll(".corner").forEach((button) => {
  button.addEventListener("click", forward);
});

document.addEventListener("keydown", (event) => {
  if (dialog.open) return;
  if (event.key === "ArrowRight") {
    event.preventDefault();
    forward();
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    back();
  }
});

names.forEach((name, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = `${String(index + 1).padStart(2, "0")} · ${name}`;
  button.addEventListener("click", () => {
    goTo(index);
    dialog.close();
  });
  list.append(button);
});

document.querySelectorAll("img[data-placeholder]").forEach((image) => {
  const showFallback = () => {
    image.hidden = true;
    const fallback = image.nextElementSibling;
    if (fallback) fallback.hidden = false;
  };

  image.addEventListener("error", showFallback, { once: true });
  if (image.complete && image.naturalWidth === 0) showFallback();
});

document.querySelector("#contents").addEventListener("click", () => {
  dialog.showModal();
});

document.querySelector("#close").addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

let touchStartX = 0;
let touchStartY = 0;
let touchStartedInPhotoGallery = false;

book.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;
  touchStartedInPhotoGallery = event.target instanceof Element
    && event.target.closest(".photo-grid-closing") !== null;
}, { passive: true });

book.addEventListener("touchend", (event) => {
  if (touchStartedInPhotoGallery) {
    touchStartedInPhotoGallery = false;
    return;
  }

  const deltaX = event.changedTouches[0].screenX - touchStartX;
  const deltaY = event.changedTouches[0].screenY - touchStartY;
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
    deltaX < 0 ? forward() : back();
  }
}, { passive: true });

book.addEventListener("touchcancel", () => {
  touchStartedInPhotoGallery = false;
}, { passive: true });

applyStack();
updateUI();

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

const toggle = document.querySelector(".theme-toggle");
const root = document.documentElement;

let lenisInstance = null;

if (
  window.Lenis &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  window.matchMedia("(min-width: 1025px)").matches
) {
  lenisInstance = new Lenis();
  const raf = (time) => {
    lenisInstance.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

const getScrollY = () => (lenisInstance ? lenisInstance.scroll : window.scrollY);

function applyStoredTheme() {
  if (root.hasAttribute("data-theme")) return;
  const stored = localStorage.getItem("theme");
  if (stored) {
    root.setAttribute("data-theme", stored);
  }
}

applyStoredTheme();

toggle?.addEventListener("click", () => {
  const current =
    root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

const menuIconBtn = document.querySelector(".menu-icon-btn");
const menuOverlay = document.querySelector(".site-menu-overlay");

if (menuIconBtn && menuOverlay) {
  const closeMenu = () => {
    menuIconBtn.classList.remove("is-open");
    menuOverlay.classList.remove("is-open");
    menuIconBtn.setAttribute("aria-expanded", "false");
    menuIconBtn.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
    lenisInstance?.start();
  };

  const openMenu = () => {
    menuIconBtn.classList.add("is-open");
    menuOverlay.classList.add("is-open");
    menuIconBtn.setAttribute("aria-expanded", "true");
    menuIconBtn.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");
    document.body.style.overflow = "hidden";
    lenisInstance?.stop();
  };

  menuIconBtn.addEventListener("click", () => {
    if (menuOverlay.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  menuOverlay.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOverlay.classList.contains("is-open")) {
      closeMenu();
    }
  });
}

const photoTriggerLink = document.querySelector(".site-menu-link-photos");
const photoStack = document.querySelector(".site-menu-photo-stack");

if (photoTriggerLink && photoStack) {
  photoTriggerLink.addEventListener("mouseover", () => {
    photoStack.classList.add("is-visible");
  });

  photoTriggerLink.addEventListener("mouseout", () => {
    photoStack.classList.remove("is-visible");
  });
}

const aboutTriggerLink = document.querySelector(".site-menu-link-about");
const aboutPreview = document.querySelector(".site-menu-about-preview");

if (aboutTriggerLink && aboutPreview) {
  aboutTriggerLink.addEventListener("mouseover", () => {
    aboutPreview.classList.add("is-visible");
  });

  aboutTriggerLink.addEventListener("mouseout", () => {
    aboutPreview.classList.remove("is-visible");
  });
}

// Reveal-footer effect: the footer sits fixed behind the page content, and
// the content reserves exactly the footer's own height at its bottom edge —
// like a card sliding up to expose the card underneath it.
const pageContent = document.querySelector(".page-content");
const siteFooter = document.querySelector(".site-footer");

if (pageContent && siteFooter) {
  const syncFooterSpacing = () => {
    pageContent.style.marginBottom = `${siteFooter.offsetHeight}px`;
  };

  syncFooterSpacing();
  window.addEventListener("resize", syncFooterSpacing);
}

const caseHeader = document.querySelector(".case-header");
const caseHeaderInner = document.querySelector(".case-header-inner");
const heroImageWrap = document.querySelector(".case-hero-image-wrap");
const heroImage = heroImageWrap?.querySelector("img");

if (caseHeader && caseHeaderInner && heroImageWrap && heroImage) {
  const ROTATE_FROM = -3;
  const ROTATE_TO = 2;
  const SCALE_FROM = 1.1;
  const HERO_SIDE_PADDING = 120; // matches --space-xl, the page's standard side padding
  const HERO_TEXT_TOP_OFFSET = 200; // fixed distance from the top of the page, regardless of viewport height
  const HERO_IMAGE_INITIAL_POKE = 120; // how much of the image peeks above the fold at rest
  const WIPE_BUFFER = 150; // extra scroll past full coverage before the text is hidden
  const isDesktopHero = window.matchMedia("(min-width: 1025px)").matches;

  // On desktop, the header text is pinned (position: fixed) at a fixed
  // HERO_TEXT_TOP_OFFSET from the top of the viewport, and holds still while
  // the image scrolls up and swipes over it. The image's resting position is
  // independent of the text — it's pinned to HERO_IMAGE_INITIAL_POKE above
  // the bottom of the viewport. Since a fixed element takes up no space in
  // normal flow, .case-header's own height has to be set explicitly so the
  // image (the next element after it) lands at that position.
  const syncHeaderHeight = () => {
    if (!isDesktopHero) {
      caseHeader.style.minHeight = "";
      caseHeaderInner.style.top = "";
      return;
    }

    caseHeaderInner.style.top = `${HERO_TEXT_TOP_OFFSET}px`;
    caseHeader.style.minHeight = `${window.innerHeight - HERO_IMAGE_INITIAL_POKE}px`;
  };

  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight);

  const updateScrollEffects = () => {
    const imageRect = heroImageWrap.getBoundingClientRect();

    if (isDesktopHero) {
      // Distance from the top of the document down to the image's bottom edge —
      // constant regardless of scroll position, so this doubles as the scrollY
      // value at which the bottom edge reaches the top of the viewport.
      const scrollYAtImageExit = imageRect.bottom + window.scrollY;
      const progress =
        scrollYAtImageExit > 0 ? Math.min(Math.max(window.scrollY / scrollYAtImageExit, 0), 1) : 1;

      // Rotation runs across the full scroll range...
      const rotation = ROTATE_FROM + progress * (ROTATE_TO - ROTATE_FROM);

      // ...and now so does the scale-down, reaching its final (padding-width)
      // size only once the image has fully scrolled off the top of the page.
      const scaleTo = (window.innerWidth - HERO_SIDE_PADDING * 2) / window.innerWidth;
      const scale = SCALE_FROM + progress * (scaleTo - SCALE_FROM);

      heroImage.style.transform = `rotate(${rotation}deg) scale(${scale})`;

      // The text is pinned in place, so once the (opaque, higher z-index)
      // image has scrolled up past it, hide it outright — otherwise the
      // rotated image's non-rectangular silhouette can leave slivers of
      // text peeking out around its corners as it passes over.
      const innerTop = caseHeaderInner.getBoundingClientRect().top;
      caseHeaderInner.style.visibility = imageRect.top <= innerTop - WIPE_BUFFER ? "hidden" : "visible";
    }

    requestAnimationFrame(updateScrollEffects);
  };

  requestAnimationFrame(updateScrollEffects);

  // Entrance: starts from a blank page (the CSS hides the pieces until
  // case-entrance-done is set), with the right-hand text a beat behind the left,
  // then the hero image rising up from below the fold. The image animates on its
  // wrapper because the img's own transform is driven by the scroll effects above.
  playEntrance({
    first: [document.querySelector(".site-nav"), caseHeaderInner.querySelector(".case-header-eyebrow")],
    second: caseHeaderInner.querySelector(".case-header-content"),
    rising: heroImageWrap,
  });

  document.body.classList.add("case-entrance-done");
}

// Image pair parallax: the left image starts 100px lower than the right (see
// .image-block-pair in the CSS). As the section scrolls through the viewport the
// left image drifts up and the right drifts down by PAIR_PARALLAX each, so the
// 100px offset has flipped by the time the section has scrolled off the top.
const imagePairs = document.querySelectorAll(".image-block-pair");

if (imagePairs.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const PAIR_PARALLAX = 100;
  const sideBySide = window.matchMedia("(min-width: 601px)"); // below this the pair stacks

  const pairs = [...imagePairs].map((section) => {
    const [left, right] = section.querySelectorAll("img");
    if (left) left.style.willChange = "transform";
    if (right) right.style.willChange = "transform";
    return { section, left, right };
  });

  const updateImagePairs = () => {
    const vh = window.innerHeight;

    pairs.forEach(({ section, left, right }) => {
      if (!left || !right) return;

      if (!sideBySide.matches) {
        left.style.transform = "";
        right.style.transform = "";
        return;
      }

      // 0 as the section's top edge enters the bottom of the viewport,
      // 1 as its bottom edge leaves the top.
      const rect = section.getBoundingClientRect();
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      const shift = progress * PAIR_PARALLAX;

      left.style.transform = `translate3d(0, ${-shift}px, 0)`;
      right.style.transform = `translate3d(0, ${shift}px, 0)`;
    });

    requestAnimationFrame(updateImagePairs);
  };

  requestAnimationFrame(updateImagePairs);
}

const arcContainer = document.querySelector(".home-projects-arc");
const isDesktopArcLayout = !!arcContainer && window.matchMedia("(min-width: 1025px)").matches;
let hoveredArcCard = null;
let hoverEffectTimeoutId = null;
let hoverEffectArmed = false;
let isScrolling = false;
let scrollSnapshotY = null;
let scrollSnapshotTime = 0;

const HOVER_EFFECT_DELAY = 400;
const HOVER_SCALE_AMOUNT = 1.05;
const HOVER_SCALE_DURATION = 350;
const SCROLL_SAMPLE_INTERVAL = 150;
const SCROLL_STOP_THRESHOLD = 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const getCurrentCardScale = (card) => {
  if (card._scaleAnimStart === undefined) return 1;
  const t = Math.min((performance.now() - card._scaleAnimStart) / HOVER_SCALE_DURATION, 1);
  return card._scaleAnimFrom + easeOutCubic(t) * (card._scaleAnimTarget - card._scaleAnimFrom);
};

const startCardScaleAnim = (card, target) => {
  card._scaleAnimFrom = getCurrentCardScale(card);
  card._scaleAnimStart = performance.now();
  card._scaleAnimTarget = target;
};

const applyHoverScaleTarget = () => {
  if (!hoveredArcCard) return;
  const targetScale = hoverEffectArmed && !isScrolling ? HOVER_SCALE_AMOUNT : 1;
  if (hoveredArcCard._scaleAnimTarget !== targetScale) {
    startCardScaleAnim(hoveredArcCard, targetScale);
  }
};

const PROJECTS = [
  {
    title: "Discover",
    image: "images/projects/covers/discover.png",
    href: "projects/discover.html",
    tagline: "Designed a 0 → 1 Exposure and Inventory solution, bringing in $1.5M in revenue",
  },
  {
    title: "Vivint",
    image: "images/projects/covers/vivint.png",
    href: "projects/vivint.html",
    tagline: "Helped establish an eCommerce sales channel, growing traffic to the shop by 109%",
  },
  {
    title: "Seed",
    image: "images/projects/covers/seed.png",
    href: "projects/seed.html",
    tagline: "Designed a dashboard and digital impact report that help reps update investors faster",
  },
  {
    title: "Meta",
    image: "images/projects/covers/meta.png",
    href: "projects/meta.html",
    tagline: "Designed automatic resets for ad spending limits, projected to free up $20-30M in gross revenue",
  },
  {
    title: "Square",
    image: "images/projects/covers/square.png",
    href: "projects/square.html",
    tagline: "Designed a Reserves dashboard that shows sellers when they’ll get their money",
  },
];

if (isDesktopArcLayout) {
  const ROTATE_FROM = 12;
  const ROTATE_TO = -2;
  const THETA_START = (110 * Math.PI) / 180;
  const THETA_END = (-30 * Math.PI) / 180;
  const ELLIPSE_CX_RATIO = 0.654;
  const ELLIPSE_RX_RATIO = 0.05;
  const BUFFER_VIEWPORTS = 2;

  const CARDS_PER_GROUP = PROJECTS.length;

  const scrollToY = (y) => {
    if (lenisInstance) {
      lenisInstance.scrollTo(y, { immediate: true });
    } else {
      window.scrollTo(0, y);
    }
  };

  const createCard = (project) => {
    const el = document.createElement(project.href ? "a" : "div");
    el.className = "home-card";
    if (project.href) {
      el.href = project.href;
    }
    const img = document.createElement("img");
    img.src = project.image;
    img.alt = project.title;
    el.appendChild(img);
    return el;
  };

  const createGroup = () => {
    const fragment = document.createDocumentFragment();
    PROJECTS.forEach((project) => {
      fragment.appendChild(createCard(project));
    });
    return fragment;
  };

  const GROUPS_PER_TRIGGER = 3;

  const createGroups = (count) => {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      fragment.appendChild(createGroup());
    }
    return fragment;
  };

  const appendGroup = () => {
    arcContainer.appendChild(createGroups(GROUPS_PER_TRIGGER));
  };

  const prependGroup = () => {
    const firstCard = arcContainer.firstElementChild;
    const beforeTop = firstCard.getBoundingClientRect().top;
    arcContainer.insertBefore(createGroups(GROUPS_PER_TRIGGER), firstCard);
    const afterTop = firstCard.getBoundingClientRect().top;
    scrollToY(getScrollY() + (afterTop - beforeTop));
  };

  const initialCards = arcContainer.querySelectorAll(".home-card");
  const middleFirstCard = initialCards[CARDS_PER_GROUP];
  const initialRect = middleFirstCard.getBoundingClientRect();
  const initialDocTop = initialRect.top + getScrollY();
  const desiredViewportTop = (window.innerHeight - initialRect.height) / 2;
  scrollToY(initialDocTop - desiredViewportTop);

  const ENTRANCE_DISSOLVE_DURATION = 900;
  const ENTRANCE_DISSOLVE_EASING = "ease-out";
  const CARDS_FADE_DELAY = 1500;
  const TEXT_FADE_DELAY = CARDS_FADE_DELAY + 500;
  const NAV_FADE_DELAY = TEXT_FADE_DELAY + 800;

  // Fades a group of elements in together, `delay` after entrance kicks off.
  const fadeInEntrance = (elements, delay) => {
    const els = elements.filter(Boolean);
    if (!els.length) return;

    els.forEach((el) => {
      el.style.transition = "none";
      el.style.opacity = "0";
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        els.forEach((el) => {
          el.style.transition = `opacity ${ENTRANCE_DISSOLVE_DURATION}ms ${ENTRANCE_DISSOLVE_EASING}`;
        });

        setTimeout(() => {
          els.forEach((el) => {
            el.style.opacity = "1";
          });

          setTimeout(() => {
            els.forEach((el) => {
              el.style.opacity = "";
              el.style.transition = "";
            });
          }, ENTRANCE_DISSOLVE_DURATION);
        }, delay);
      });
    });
  };

  fadeInEntrance(Array.from(arcContainer.querySelectorAll(".home-card")), CARDS_FADE_DELAY);
  fadeInEntrance([document.querySelector(".home-intro-text-arc")], TEXT_FADE_DELAY);
  fadeInEntrance([document.querySelector(".site-nav")], NAV_FADE_DELAY);

  document.body.classList.remove("entrance-pending");

  const updateArcCards = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = vw * ELLIPSE_CX_RATIO;
    const rx = vw * ELLIPSE_RX_RATIO;
    const naturalCenterX = vw / 2;

    const cards = arcContainer.querySelectorAll(".home-card");

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);

      const rotation = ROTATE_FROM + progress * (ROTATE_TO - ROTATE_FROM);
      const theta = THETA_START + progress * (THETA_END - THETA_START);
      const targetX = cx + rx * Math.cos(theta);
      const translateX = targetX - naturalCenterX;
      const scale = getCurrentCardScale(card);

      card.style.transform = `translateX(${translateX}px) rotate(${rotation}deg) scale(${scale})`;
    });

    const lastCard = cards[cards.length - 1];
    const firstCard = cards[0];

    if (lastCard.getBoundingClientRect().top < vh * BUFFER_VIEWPORTS) {
      appendGroup();
    }

    if (firstCard.getBoundingClientRect().bottom > -vh * BUFFER_VIEWPORTS) {
      prependGroup();
    }

    const settledScrollY = getScrollY();
    const now = performance.now();
    if (scrollSnapshotY === null) {
      scrollSnapshotY = settledScrollY;
      scrollSnapshotTime = now;
    } else if (now - scrollSnapshotTime >= SCROLL_SAMPLE_INTERVAL) {
      const moved = Math.abs(settledScrollY - scrollSnapshotY);
      const nowScrolling = moved > SCROLL_STOP_THRESHOLD;
      if (nowScrolling !== isScrolling) {
        isScrolling = nowScrolling;
        applyHoverScaleTarget();
      }
      scrollSnapshotY = settledScrollY;
      scrollSnapshotTime = now;
    }

    requestAnimationFrame(updateArcCards);
  };

  requestAnimationFrame(updateArcCards);
}

const workListMobile = document.querySelector(".work-list-mobile");

if (workListMobile && arcContainer) {
  const itemsContainer = document.createElement("div");
  itemsContainer.className = "work-list-items";

  PROJECTS.forEach((project, index) => {
    if (index > 0) {
      itemsContainer.appendChild(document.createElement("hr")).className = "work-list-divider";
    }

    const item = document.createElement(project.href ? "a" : "div");
    item.className = "work-list-item";
    if (project.href) {
      item.href = project.href;
    }

    const text = document.createElement("div");
    text.className = "work-list-item-text";

    const heading = document.createElement("h2");
    heading.textContent = project.title;
    text.appendChild(heading);

    const tagline = document.createElement("p");
    tagline.textContent = project.tagline;
    text.appendChild(tagline);

    item.appendChild(text);

    const card = document.createElement("div");
    card.className = "work-list-card";
    const img = document.createElement("img");
    img.src = project.image;
    img.alt = project.title;
    card.appendChild(img);
    item.appendChild(card);

    itemsContainer.appendChild(item);
  });

  workListMobile.appendChild(itemsContainer);

  const taglineBlock = workListMobile.querySelector(".work-list-tagline");
  const firstItemText = itemsContainer.querySelector(".work-list-item-text");
  const firstCard = itemsContainer.querySelector(".work-list-card");

  if (taglineBlock && firstItemText && firstCard) {
    const adjustTaglineHeight = () => {
      const itemTextHeight = firstItemText.getBoundingClientRect().height;
      const cardMarginTop = parseFloat(getComputedStyle(firstCard).marginTop);
      const cardHeight = firstCard.getBoundingClientRect().height;
      const requiredHeight = Math.max(
        200,
        window.innerHeight - itemTextHeight - cardMarginTop - cardHeight / 2
      );
      taglineBlock.style.minHeight = `${requiredHeight}px`;
    };

    adjustTaglineHeight();
    window.addEventListener("resize", adjustTaglineHeight);
  }
}

const introTextArc = document.querySelector(".home-intro-text-arc");
const hoverTextArc = document.querySelector(".home-hover-text-arc");
const cardCursor = document.querySelector(".home-card-cursor");
const cardCursorDot = document.querySelector(".home-card-cursor-dot");

if (introTextArc && hoverTextArc && isDesktopArcLayout) {
  const introTopAlignRect = introTextArc.getBoundingClientRect();
  hoverTextArc.style.top = `${introTopAlignRect.top}px`;
  hoverTextArc.style.bottom = "auto";

  const CROSSFADE_DELAY = 300;
  let crossfadeTimeoutId = null;

  const clearPendingCrossfade = () => {
    if (crossfadeTimeoutId) {
      clearTimeout(crossfadeTimeoutId);
      crossfadeTimeoutId = null;
    }
  };

  const hoverTextArcHeading = hoverTextArc.querySelector("h2");
  const hoverTextArcBody = hoverTextArc.querySelector("p");

  arcContainer.addEventListener("mouseover", (event) => {
    const hoveredCard = event.target.closest(".home-card");
    if (hoveredCard) {
      const img = hoveredCard.querySelector("img");
      const project = PROJECTS.find((p) => p.title === img.alt);

      clearPendingCrossfade();
      // A class rather than an inline opacity: the page-load entrance sets inline
      // opacity on a timer, which would otherwise bring the heading back mid-hover.
      introTextArc.classList.add("is-covered");
      hoverTextArc.style.opacity = "0";
      crossfadeTimeoutId = setTimeout(() => {
        if (project) {
          hoverTextArcHeading.textContent = project.title;
          hoverTextArcBody.textContent = project.tagline;
        }
        hoverTextArc.style.opacity = "1";
      }, CROSSFADE_DELAY);
    }
  });

  arcContainer.addEventListener("mouseout", (event) => {
    if (event.target.closest(".home-card")) {
      clearPendingCrossfade();
      hoverTextArc.style.opacity = "0";
      crossfadeTimeoutId = setTimeout(() => {
        introTextArc.classList.remove("is-covered");
      }, CROSSFADE_DELAY);
    }
  });

  arcContainer.addEventListener("mouseover", (event) => {
    const hoveredCard = event.target.closest(".home-card");
    if (hoveredCard) {
      hoveredArcCard = hoveredCard;
      hoverEffectArmed = false;
      arcContainer.querySelectorAll(".home-card").forEach((card) => {
        card.style.opacity = card === hoveredCard ? "1" : "0.5";
      });

      if (hoverEffectTimeoutId) {
        clearTimeout(hoverEffectTimeoutId);
      }
      hoverEffectTimeoutId = setTimeout(() => {
        if (hoveredArcCard === hoveredCard) {
          hoverEffectArmed = true;
          applyHoverScaleTarget();
          if (cardCursorDot) {
            cardCursorDot.classList.add("is-visible");
          }
        }
      }, HOVER_EFFECT_DELAY);
    }
  });

  arcContainer.addEventListener("mouseout", (event) => {
    const unhoveredCard = event.target.closest(".home-card");
    if (unhoveredCard) {
      hoveredArcCard = null;
      hoverEffectArmed = false;
      arcContainer.querySelectorAll(".home-card").forEach((card) => {
        card.style.opacity = "1";
      });

      if (hoverEffectTimeoutId) {
        clearTimeout(hoverEffectTimeoutId);
        hoverEffectTimeoutId = null;
      }
      startCardScaleAnim(unhoveredCard, 1);
      if (cardCursorDot) {
        cardCursorDot.classList.remove("is-visible");
      }
    }
  });

  arcContainer.addEventListener("mousemove", (event) => {
    if (cardCursor && event.target.closest(".home-card")) {
      cardCursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
    }
  });
}

const homeIntroText = document.querySelector(".home-intro-text");
const firstHomeCard = document.querySelector(".home-card");

if (homeIntroText && firstHomeCard) {
  const WIPE_BUFFER = 150;

  const updateHomeIntroWipe = () => {
    const cardRect = firstHomeCard.getBoundingClientRect();
    const textBottom = homeIntroText.getBoundingClientRect().bottom;
    homeIntroText.style.visibility = cardRect.bottom <= textBottom + WIPE_BUFFER ? "hidden" : "visible";
    requestAnimationFrame(updateHomeIntroWipe);
  };

  requestAnimationFrame(updateHomeIntroWipe);
}

const photoColumns = document.querySelector(".photos-columns");

if (photoColumns) {
  const columns = [...photoColumns.querySelectorAll(".photos-column")].map((column) => [
    ...column.querySelectorAll("img"),
  ]);

  const icon = (path) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

  const lightbox = document.createElement("dialog");
  lightbox.className = "lightbox";
  lightbox.setAttribute("aria-label", "Photo viewer");
  lightbox.tabIndex = -1;
  lightbox.innerHTML = `
    <img class="lightbox-photo" alt="" />
    <button type="button" class="lightbox-btn lightbox-close" aria-label="Close">${icon("M18 6L6 18M6 6l12 12")}</button>
    <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">${icon("M15 5l-7 7 7 7")}</button>
    <button type="button" class="lightbox-btn lightbox-next" aria-label="Next photo">${icon("M9 5l7 7-7 7")}</button>
  `;
  document.body.appendChild(lightbox);

  const photo = lightbox.querySelector(".lightbox-photo");
  let order = [];
  let current = 0;

  // Side-by-side columns read left to right, row by row; stacked (phones) read top to bottom.
  const readingOrder = () => {
    const sideBySide = columns.length > 1 && columns[0][0].offsetLeft !== columns[1][0].offsetLeft;
    if (!sideBySide) return columns.flat();
    const rows = Math.max(...columns.map((column) => column.length));
    return Array.from({ length: rows }, (_, row) => columns.map((column) => column[row]))
      .flat()
      .filter(Boolean);
  };

  const wrap = (index) => (index + order.length) % order.length;

  const show = (index) => {
    current = wrap(index);
    const thumb = order[current];
    const full = new Image();

    // Show the copy already on the page at once, then swap in the large one.
    photo.src = thumb.currentSrc || thumb.src;
    photo.alt = thumb.alt;
    full.onload = () => {
      if (order[current] === thumb) photo.src = full.src;
    };
    full.src = thumb.dataset.full;

    [current - 1, current + 1].forEach((i) => {
      new Image().src = order[wrap(i)].dataset.full;
    });
  };

  const open = (thumb) => {
    order = readingOrder();
    show(order.indexOf(thumb));
    lightbox.showModal();
    // Focus the viewer itself, so no button looks selected until you Tab to it.
    lightbox.focus();
    document.body.style.overflow = "hidden";
    lenisInstance?.stop();
  };

  lightbox.addEventListener("close", () => {
    document.body.style.overflow = "";
    lenisInstance?.start();
  });

  columns.flat().forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", () => open(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(img);
      }
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  const step = (direction) => (event) => {
    show(current + direction);
    // A mouse click shouldn't leave the arrow looking selected; keyboard use keeps focus.
    if (event.detail > 0) lightbox.focus();
  };
  lightbox.querySelector(".lightbox-prev").addEventListener("click", step(-1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", step(1));

  // Clicking the empty space around the photo closes it.
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      lightbox.close();
      return;
    }
    if (event.target !== photo || !photo.naturalWidth) return;
    const box = photo.getBoundingClientRect();
    const scale = Math.min(box.width / photo.naturalWidth, box.height / photo.naturalHeight);
    const insideX = Math.abs(event.clientX - (box.left + box.width / 2)) <= (photo.naturalWidth * scale) / 2;
    const insideY = Math.abs(event.clientY - (box.top + box.height / 2)) <= (photo.naturalHeight * scale) / 2;
    if (!insideX || !insideY) lightbox.close();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox.open) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    }
  });
}

// About and Photos: nav, then the intro text (as on the case studies), then the
// photos dissolve in from left to right: one photo at a time on About, one whole
// column at a time on Photos.
const introText = document.querySelector(".about-hero-text, .photos-hero-text");
const introPhotos = [...document.querySelectorAll(".about-hero-photos img, .photos-column")];

if (introText && introPhotos.length) {
  playEntrance({
    first: [document.querySelector(".site-nav")],
    second: introText,
    ripple: introPhotos,
  });
  document.body.classList.add("page-entrance-done");
}

// Shared page-load animation: `first` fades in, `second` follows a beat later
// (same fade as the home page), then either `rising` slides up from below the
// screen or each element in `ripple` dissolves in just after the one before.
function playEntrance({ first, second, rising, ripple = [] }) {
  const DURATION = 900; // matches the home page's ENTRANCE_DISSOLVE_DURATION
  const EASING = "ease-out";
  const START_DELAY = 1000; // blank-page pause before anything appears
  const RIPPLE_DURATION = 600;
  const RIPPLE_STEP = 90; // gap between one fade starting and the next
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.scrollY > 0) return;

  const play = (el, keyframes, delay) =>
    el?.animate(keyframes, { duration: DURATION, easing: EASING, delay, fill: "backwards" });
  const fade = [{ opacity: 0 }, { opacity: 1 }];

  first.forEach((el) => play(el, fade, START_DELAY));
  play(second, fade, START_DELAY + 150);
  play(rising, [{ transform: "translateY(100vh)" }, { transform: "translateY(0)" }], START_DELAY + 300);
  ripple.forEach((el, index) => {
    el.animate(fade, {
      duration: RIPPLE_DURATION,
      easing: EASING,
      delay: START_DELAY + 300 + index * RIPPLE_STEP,
      fill: "backwards",
    });
  });
}

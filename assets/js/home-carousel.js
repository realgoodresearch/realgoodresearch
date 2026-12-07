document.addEventListener("DOMContentLoaded", () => {
  const slot = document.querySelector("#home-news-slot");
  const listing = document.querySelector(".quarto-listing#listing-home-news");
  if (!slot || !listing) return;

  slot.appendChild(listing);

  const cards = Array.from(listing.querySelectorAll(".g-col-1"));
  if (!cards.length) return;

  const videoCards = new Map([
    [
      "/news/posts/20261207-haaretz.html",
      {
        src: "assets/images/news/20261207-haaretz/haaretz-almawasi.mp4",
        poster: "assets/images/news/20261207-haaretz/haaretz-home-poster.webp",
      },
    ],
  ]);

  cards.forEach((card) => {
    const link = card.querySelector(".quarto-grid-link");
    const image = card.querySelector(".card-img-top img");
    if (!link || !image) return;

    const pathname = new URL(link.href, window.location.href).pathname;
    const videoConfig = Array.from(videoCards.entries()).find(([path]) =>
      pathname.endsWith(path)
    )?.[1];
    if (!videoConfig) return;

    const video = document.createElement("video");
    video.className = `${image.className} home-news-card-video`;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = new URL(videoConfig.poster, document.baseURI).href;
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;

    const source = document.createElement("source");
    source.src = new URL(videoConfig.src, document.baseURI).href;
    source.type = "video/mp4";
    video.appendChild(source);

    const fallback = document.createElement("img");
    fallback.src = video.poster;
    fallback.alt = "";
    video.appendChild(fallback);

    image.replaceWith(video);
  });

  let activeIndex = 0;
  const cssDelay = window.getComputedStyle(slot).getPropertyValue("--carousel-delay-ms").trim();
  const parsedDelay = Number.parseInt(cssDelay, 10);
  const intervalMs = Number.isFinite(parsedDelay) && parsedDelay > 0 ? parsedDelay : 8000;
  let timerId = null;

  const setActive = (index) => {
    cards.forEach((card, i) => {
      const active = i === index;
      const wasActive = card.classList.contains("is-active");
      card.classList.toggle("is-active", active);

      const video = card.querySelector(".home-news-card-video");
      if (!video) return;

      if (active && !document.hidden) {
        if (!wasActive) video.currentTime = 0;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  };

  document.addEventListener("visibilitychange", () => setActive(activeIndex));

  const goTo = (index) => {
    activeIndex = (index + cards.length) % cards.length;
    setActive(activeIndex);
  };

  const startAutoPlay = () => {
    if (cards.length < 2) return;
    if (timerId) window.clearInterval(timerId);
    timerId = window.setInterval(() => {
      goTo(activeIndex + 1);
    }, intervalMs);
  };

  const createControlButton = (direction, label) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `home-carousel-control home-carousel-control-${direction}`;
    button.setAttribute("aria-label", label);
    button.innerHTML = direction === "prev" ? "&#10094;" : "&#10095;";
    return button;
  };

  const prevButton = createControlButton("prev", "Previous news post");
  const nextButton = createControlButton("next", "Next news post");
  listing.appendChild(prevButton);
  listing.appendChild(nextButton);

  prevButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    goTo(activeIndex - 1);
    startAutoPlay();
  });

  nextButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    goTo(activeIndex + 1);
    startAutoPlay();
  });

  setActive(activeIndex);
  startAutoPlay();
});

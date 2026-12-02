document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("siteHeader");
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  // Sticky header elevation on scroll
  const syncHeaderShadow = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  syncHeaderShadow();
  window.addEventListener("scroll", syncHeaderShadow, { passive: true });

  // Accessible desktop dropdown toggles (for keyboard & click)
  const dropdownItems = document.querySelectorAll(".has-dropdown");
  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".dropdown-trigger");
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = !item.classList.contains("is-open");
      dropdownItems.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".dropdown-trigger").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", () => {
    dropdownItems.forEach((item) => {
      item.classList.remove("is-open");
      item.querySelector(".dropdown-trigger").setAttribute("aria-expanded", "false");
    });
  });

  // Mobile navigation drawer
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.hasAttribute("hidden");
      if (isOpen) {
        mobileDrawer.removeAttribute("hidden");
        mobileToggle.setAttribute("aria-expanded", "true");
      } else {
        mobileDrawer.setAttribute("hidden", "");
        mobileToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Hero carousel
  const slides = Array.from(document.querySelectorAll(".hero__slide"));
  const bullets = Array.from(document.querySelectorAll(".hero__bullet"));
  const heroPrev = document.getElementById("heroPrev");
  const heroNext = document.getElementById("heroNext");
  let activeSlide = 0;
  let heroTimer;

  const setSlide = (index) => {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === activeSlide));
    bullets.forEach((bullet, i) => bullet.classList.toggle("is-active", i === activeSlide));
  };

  const resetHeroTimer = () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => setSlide(activeSlide + 1), 5500);
  };

  bullets.forEach((bullet) => {
    bullet.addEventListener("click", () => {
      setSlide(Number(bullet.dataset.slide));
      resetHeroTimer();
    });
  });

  if (heroPrev && heroNext) {
    heroPrev.addEventListener("click", () => {
      setSlide(activeSlide - 1);
      resetHeroTimer();
    });
    heroNext.addEventListener("click", () => {
      setSlide(activeSlide + 1);
      resetHeroTimer();
    });
  }
  resetHeroTimer();

  // Best Hotel Deals carousel scrolling
  const hotelCarousel = document.getElementById("hotelCarousel");
  const hotelsPrev = document.getElementById("hotelsPrev");
  const hotelsNext = document.getElementById("hotelsNext");

  if (hotelCarousel && hotelsPrev && hotelsNext) {
    const scrollHotels = (direction) => {
      const card = hotelCarousel.querySelector(".hotel-card");
      const step = card ? card.getBoundingClientRect().width + 24 : 320;
      hotelCarousel.scrollBy({ left: direction * step, behavior: "smooth" });
    };
    hotelsPrev.addEventListener("click", () => scrollHotels(-1));
    hotelsNext.addEventListener("click", () => scrollHotels(1));
  }

  // Events & Wedding tabs
  const eventTabs = document.querySelectorAll("[data-event-tab]");
  const eventPanels = document.querySelectorAll("[data-event-panel]");
  const eventShowcaseImage = document.getElementById("eventShowcaseImage");
  const eventMediaMap = {
    wedding: {
      src: "https://bookyatra.in/wp-content/uploads/2022/10/himage_1654078755_3.jpg",
      alt: "Destination wedding hospitality and resort venue",
    },
    events: {
      src: "https://bookyatra.in/wp-content/uploads/2023/07/IMG_8341-scaled.jpg",
      alt: "Corporate ceremonies and gala events",
    },
  };

  eventTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.eventTab;
      eventTabs.forEach((t) => {
        const isCurrent = t.dataset.eventTab === target;
        t.classList.toggle("is-active", isCurrent);
        t.setAttribute("aria-selected", String(isCurrent));
      });
      eventPanels.forEach((panel) => {
        if (panel.dataset.eventPanel === target) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
      if (eventShowcaseImage && eventMediaMap[target]) {
        eventShowcaseImage.src = eventMediaMap[target].src;
        eventShowcaseImage.alt = eventMediaMap[target].alt;
      }
    });
  });

  // WhatsApp popover toggle
  const whatsappToggle = document.getElementById("whatsappToggle");
  const whatsappPopover = document.getElementById("whatsappPopover");
  const closeWhatsapp = document.getElementById("closeWhatsapp");

  if (whatsappToggle && whatsappPopover) {
    const toggleWhatsapp = (forceClose = false) => {
      const shouldOpen = !forceClose && whatsappPopover.hasAttribute("hidden");
      if (shouldOpen) {
        whatsappPopover.removeAttribute("hidden");
        whatsappToggle.setAttribute("aria-expanded", "true");
      } else {
        whatsappPopover.setAttribute("hidden", "");
        whatsappToggle.setAttribute("aria-expanded", "false");
      }
    };
    whatsappToggle.addEventListener("click", () => toggleWhatsapp());
    if (closeWhatsapp) {
      closeWhatsapp.addEventListener("click", () => toggleWhatsapp(true));
    }
  }

  // Enquiry modal
  const enquiryModal = document.getElementById("enquiryModal");
  const openEnquiryBtns = document.querySelectorAll("[data-open-enquiry]");
  const closeEnquiryBtns = document.querySelectorAll("[data-close-enquiry]");
  const enquiryForm = document.getElementById("enquiryForm");
  const enquiryFeedback = document.getElementById("enquiryFeedback");
  const enquiryActions = document.getElementById("enquiryActions");
  const enquiryWhatsappLink = document.getElementById("enquiryWhatsappLink");
  const enquiryEmailLink = document.getElementById("enquiryEmailLink");
  const enquirySubmitBtn = document.getElementById("enquirySubmitBtn");
  const bookingDestination = document.getElementById("bookingDestination");
  const bookingCheckin = document.getElementById("bookingCheckin");
  const bookingCheckout = document.getElementById("bookingCheckout");

  const todayIso = new Date().toISOString().split("T")[0];
  if (bookingCheckin) bookingCheckin.min = todayIso;
  if (bookingCheckout) bookingCheckout.min = todayIso;
  if (bookingCheckin && bookingCheckout) {
    bookingCheckin.addEventListener("change", () => {
      bookingCheckout.min = bookingCheckin.value || todayIso;
      if (bookingCheckout.value && bookingCheckout.value < bookingCheckin.value) {
        bookingCheckout.value = bookingCheckin.value;
      }
    });
  }

  const openModal = (presetDestination = "") => {
    if (!enquiryModal) return;
    if (bookingDestination && presetDestination) {
      const hasMatch = Array.from(bookingDestination.options).some(
        (opt) => opt.value === presetDestination
      );
      if (hasMatch) bookingDestination.value = presetDestination;
    }
    if (enquiryFeedback) {
      enquiryFeedback.setAttribute("hidden", "");
      enquiryFeedback.classList.remove("form-feedback--error");
    }
    if (enquiryActions) enquiryActions.setAttribute("hidden", "");
    enquiryModal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!enquiryModal) return;
    enquiryModal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  };

  openEnquiryBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      if (mobileDrawer && !mobileDrawer.hasAttribute("hidden")) {
        mobileDrawer.setAttribute("hidden", "");
        mobileToggle.setAttribute("aria-expanded", "false");
      }
      openModal(btn.dataset.destination || "");
    })
  );

  closeEnquiryBtns.forEach((btn) => btn.addEventListener("click", closeModal));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  if (enquiryForm && enquiryFeedback) {
    enquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(enquiryForm);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const destination = String(data.get("destination") || "").trim();
      const checkin = String(data.get("checkin") || "").trim();
      const checkout = String(data.get("checkout") || "").trim();
      const rooms = String(data.get("rooms") || "1").trim();
      const guests = String(data.get("guests") || "2").trim();
      const notes = String(data.get("notes") || "").trim();

      const payload = {
        name,
        phone,
        email,
        destination,
        checkin,
        checkout,
        rooms,
        guests,
        notes,
      };

      const originalBtnText = enquirySubmitBtn ? enquirySubmitBtn.textContent : "";
      if (enquirySubmitBtn) {
        enquirySubmitBtn.disabled = true;
        enquirySubmitBtn.textContent = "Submitting...";
      }

      const isGithubPages = window.location.hostname.endsWith(".github.io");
      const isNetlifyHost = window.location.hostname.endsWith(".netlify.app");
      let savedRef = "";
      let submittedOk = false;
      let deliveryChannel = "";

      // 1. Local Python booking API (localhost / tunnel)
      if (!isGithubPages && !isNetlifyHost) {
        try {
          const apiRes = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (apiRes.ok) {
            const result = await apiRes.json();
            savedRef = result.id || "";
            submittedOk = true;
            deliveryChannel = "local";
          }
        } catch (_) {
          // Try next channel
        }
      }

      // 2. Netlify Forms URL-encoded POST (when hosted on Netlify)
      if (!submittedOk && !isGithubPages) {
        try {
          const encoded = new URLSearchParams(data).toString();
          const netlifyRes = await fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: encoded,
          });
          if (netlifyRes.ok) {
            submittedOk = true;
            deliveryChannel = "netlify";
          }
        } catch (_) {
          // Try next channel
        }
      }

      // 3. Static host fallback (GitHub Pages): try FormSubmit email relay + generate local Ref ID
      if (!submittedOk) {
        const now = new Date();
        const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
        savedRef = `BY-${mmdd}-${rand}`;

        try {
          const formSubmitRes = await fetch("https://formsubmit.co/ajax/contact@bookyatra.in", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              _subject: `New Book Yatra Booking (${savedRef}) - ${destination}`,
              ref: savedRef,
              ...payload,
            }),
          });
          if (formSubmitRes.ok) {
            const fsData = await formSubmitRes.json();
            if (fsData && (fsData.success === "true" || fsData.success === true)) {
              deliveryChannel = "email";
            }
          }
        } catch (_) {
          // Continue with WhatsApp / Email fallback
        }
        submittedOk = true;
      }

      if (enquirySubmitBtn) {
        enquirySubmitBtn.disabled = false;
        enquirySubmitBtn.textContent = originalBtnText;
      }

      const summaryLines = [
        `New Hotel Booking Request`,
        savedRef ? `Ref: ${savedRef}` : null,
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        `Hotel/Package: ${destination}`,
        checkin ? `Check-in: ${checkin}` : null,
        checkout ? `Check-out: ${checkout}` : null,
        `Rooms: ${rooms} | Travelers: ${guests}`,
        notes ? `Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      if (enquiryWhatsappLink) {
        enquiryWhatsappLink.href = `https://wa.me/918263968261?text=${encodeURIComponent(summaryLines)}`;
      }
      if (enquiryEmailLink) {
        const mailSubject = `Booking Request ${savedRef ? `(${savedRef}) ` : ""}- ${destination}`;
        enquiryEmailLink.href = `mailto:contact@bookyatra.in?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(summaryLines)}`;
      }
      if (enquiryActions) enquiryActions.removeAttribute("hidden");

      enquiryFeedback.classList.remove("form-feedback--error");
      if (deliveryChannel === "local") {
        enquiryFeedback.textContent = `Booking saved (Ref: ${savedRef})! Our desk has been notified and will reach out on ${phone}. You can also tap below to send on WhatsApp.`;
      } else if (deliveryChannel === "netlify" || deliveryChannel === "email") {
        enquiryFeedback.textContent = `Booking sent${savedRef ? ` (Ref: ${savedRef})` : ""}! Our desk will contact you on ${phone} shortly. You can also message us directly on WhatsApp below.`;
      } else {
        enquiryFeedback.textContent = `Booking ready (Ref: ${savedRef})! Tap "Send This Booking on WhatsApp" or "Send via Email App" below to deliver your request instantly.`;
      }
      enquiryFeedback.removeAttribute("hidden");
      enquiryFeedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (submittedOk) {
        enquiryForm.reset();
      }
    });
  }
});

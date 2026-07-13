// Public Nepal Dental Hospital & Polyclinic — Application Interactions & Page Logic

document.addEventListener("DOMContentLoaded", () => {
  // Initialize all interactive modules
  initCustomCursor();
  initMobileMenu();
  initStickyHeader();
  initHeroParallax();
  initScrollReveals();
  initAnimatedStats();
  initServiceCardFlip();
  initReviewCarousel();
  initBookingModal();
  initContactFormValidation();
});

/* ==========================================================================
   1. Custom Cursor Follower (Lerp-based)
   ========================================================================== */
function initCustomCursor() {
  const cursor = document.getElementById("custom-cursor");
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  
  if (!cursor || !dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let isMoving = false;

  // Track Mouse Movement
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMoving = true;
  });

  // Smooth Ring Follower loop using Linear Interpolation (Lerp)
  function updateCursor() {
    if (isMoving) {
      // Lerp logic: currentPos + (targetPos - currentPos) * speed
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(updateCursor);
  }
  requestAnimationFrame(updateCursor);

  // Add Hover Class triggers on all Interactive Elements
  function addHoverEffects() {
    const hoverables = document.querySelectorAll(
      "a, button, select, input, textarea, .srv-opt-card, .service-inner, .slot-btn, .nav-toggle, [role='button']"
    );
    
    hoverables.forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("hovered"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("hovered"));
    });
  }
  
  addHoverEffects();
  
  // Re-apply hover effects when dynamic elements or DOM modifications occur
  const observer = new MutationObserver(addHoverEffects);
  observer.observe(document.body, { childList: true, subtree: true });
}

/* ==========================================================================
   2. Mobile Navigation Toggle
   ========================================================================== */
function initMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const links = document.querySelectorAll(".nav-link, .nav-btn");

  if (!toggle || !menu) return;

  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    toggle.classList.toggle("open");
    menu.classList.toggle("open");
  });

  // Close Menu on clicking any nav element
  links.forEach(link => {
    link.addEventListener("click", () => {
      toggle.classList.remove("open");
      menu.classList.remove("open");
    });
  });

  // Close Menu if clicked outside
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      toggle.classList.remove("open");
      menu.classList.remove("open");
    }
  });
}

/* ==========================================================================
   3. Sticky / Blurring Navbar on Scroll
   ========================================================================== */
function initStickyHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
}

/* ==========================================================================
   4. Parallax Background & Motif Illustration
   ========================================================================== */
function initHeroParallax() {
  const hero = document.getElementById("home");
  const elements = document.querySelectorAll(".parallax-element");
  const bgBlob = document.getElementById("hero-bg-blob");

  if (!hero) return;

  hero.addEventListener("mousemove", (e) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Calculate distance from center (percentage scale: -0.5 to 0.5)
    const mouseX = (e.clientX / width) - 0.5;
    const mouseY = (e.clientY / height) - 0.5;

    // Apply translation to each floating layer based on depth coeff
    elements.forEach((el) => {
      const depth = parseFloat(el.getAttribute("data-depth")) || 0.1;
      const moveX = mouseX * depth * width * 0.8;
      const moveY = mouseY * depth * height * 0.8;
      
      // Keep float animation reference intact by overlaying translations
      el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });

    // Move bg gradient blob in direction of cursor
    if (bgBlob) {
      const blobX = mouseX * 60;
      const blobY = mouseY * 60;
      bgBlob.style.transform = `translate3d(${blobX}px, ${blobY}px, 0)`;
    }
  });
}

/* ==========================================================================
   5. Scroll Reveals (Intersection Observer)
   ========================================================================== */
function initScrollReveals() {
  const elements = document.querySelectorAll(".scroll-reveal");
  
  if (elements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        
        // Handle nav active link highlight on scroll
        const targetId = entry.target.getAttribute("id");
        if (targetId) {
          updateActiveNavLink(targetId);
        }
        
        // Stop observing if fade animation only triggers once
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  elements.forEach(el => observer.observe(el));
  
  // Also observe sections themselves to highlight correct nav links
  const sections = document.querySelectorAll("section");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        updateActiveNavLink(id);
      }
    });
  }, { threshold: 0.35 });
  
  sections.forEach(sec => sectionObserver.observe(sec));
}

function updateActiveNavLink(sectionId) {
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${sectionId}`) {
      link.classList.add("active");
    }
  });
}

/* ==========================================================================
   6. Incremental Counter Animation
   ========================================================================== */
function initAnimatedStats() {
  const statElements = document.querySelectorAll(".stat-num");
  
  statElements.forEach(stat => {
    const valString = stat.getAttribute("data-val");
    if (!valString) return; // 24/7 static text fallback
    
    const targetVal = parseInt(valString, 10);
    
    // Trigger scroll-checked reveal using intersection
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(stat, targetVal);
          observer.unobserve(stat);
        }
      });
    }, { threshold: 0.8 });

    observer.observe(stat);
  });

  function animateCounter(element, target) {
    let current = 0;
    const duration = 1500; // Total ms for animation
    const startTime = performance.now();

    function update(timestamp) {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (easeOutQuad)
      const easeProgress = progress * (2 - progress);
      current = Math.floor(easeProgress * target);
      
      // Check formatting criteria
      if (target === 15) {
        element.textContent = `${current}+`;
      } else if (target === 10) {
        element.textContent = `${current}K+`;
      } else {
        element.textContent = current;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }
}

/* ==========================================================================
   7. Touch-friendly Flipping Service Cards
   ========================================================================== */
function initServiceCardFlip() {
  const cards = document.querySelectorAll(".service-card");
  
  cards.forEach(card => {
    // Standard tap triggers flip on touch screens
    card.addEventListener("click", function(e) {
      // If clicking inside a button, do not toggle flip (let button trigger booking)
      if (e.target.closest("button")) return;
      
      // Toggle flipped state
      const isFlipped = card.classList.contains("flipped");
      
      // Close other flipped cards first
      cards.forEach(c => c.classList.remove("flipped"));
      
      if (!isFlipped) {
        card.classList.add("flipped");
      }
    });
  });
}

/* ==========================================================================
   8. Star Rating Reviews Slider
   ========================================================================== */
function initReviewCarousel() {
  const track = document.getElementById("testimonial-track");
  const dotsContainer = document.getElementById("carousel-dots-container");
  const btnPrev = document.querySelector(".btn-prev");
  const btnNext = document.querySelector(".btn-next");
  
  if (!track || !dotsContainer) return;
  
  const cards = Array.from(track.children);
  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;
  let autoPlayInterval = null;

  // Create Slide Dots dynamically
  cards.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.classList.add("carousel-dot-btn");
    dot.setAttribute("aria-label", `Go to review slide ${idx + 1}`);
    if (idx === 0) dot.classList.add("active");
    dot.addEventListener("click", () => {
      goToSlide(idx);
      resetAutoPlay();
    });
    dotsContainer.appendChild(dot);
  });
  
  const dots = Array.from(dotsContainer.children);

  // Set Width parameters
  function updateSlidePositions() {
    const cardWidth = track.offsetWidth;
    cards.forEach((card) => {
      card.style.width = `${cardWidth}px`;
    });
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
  }
  
  // Resize handler
  window.addEventListener("resize", updateSlidePositions);
  // Initial run
  setTimeout(updateSlidePositions, 100);

  function goToSlide(index) {
    if (index < 0) index = cards.length - 1;
    if (index >= cards.length) index = 0;
    
    currentIndex = index;
    const cardWidth = track.offsetWidth;
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
    
    // Update dots state
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentIndex);
    });
  }

  // Next / Prev Button bindings
  if (btnPrev && btnNext) {
    btnPrev.addEventListener("click", () => {
      goToSlide(currentIndex - 1);
      resetAutoPlay();
    });
    
    btnNext.addEventListener("click", () => {
      goToSlide(currentIndex + 1);
      resetAutoPlay();
    });
  }

  // Touch Drag Support
  track.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.pageX - track.offsetLeft;
    resetAutoPlay();
  });

  track.addEventListener("mouseleave", () => {
    isDragging = false;
  });

  track.addEventListener("mouseup", () => {
    isDragging = false;
  });

  track.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 0.5; // Drag speed multiplier
    
    if (walk > 50) {
      goToSlide(currentIndex - 1);
      isDragging = false;
    } else if (walk < -50) {
      goToSlide(currentIndex + 1);
      isDragging = false;
    }
  });

  // Mobile Touch Swipe support
  let touchStartX = 0;
  track.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
    resetAutoPlay();
  });

  track.addEventListener("touchend", (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const difference = touchStartX - touchEndX;
    
    if (difference > 50) {
      goToSlide(currentIndex + 1);
    } else if (difference < -50) {
      goToSlide(currentIndex - 1);
    }
  });

  // Autoplay functionality
  function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 6000);
  }

  function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
  }

  startAutoPlay();
}

/* ==========================================================================
   9. Multi-Step Appointment Booking Modal State Machine
   ========================================================================== */
function initBookingModal() {
  const modal = document.getElementById("booking-modal");
  const modalTriggers = document.querySelectorAll("#nav-book-btn, #hero-book-btn, .book-this-service, .book-this-doctor");
  const modalClose = document.getElementById("modal-close");
  const finishBtn = document.getElementById("modal-finish-btn");
  
  // Steps management
  const steps = Array.from(document.querySelectorAll(".modal-step-pane"));
  const progressSteps = Array.from(document.querySelectorAll(".progress-step"));
  let activeStepIdx = 0;
  
  // Form State Values
  let bookingData = {
    service: "",
    date: "",
    time: "",
    name: "",
    phone: "",
    notes: ""
  };

  if (!modal) return;

  // Open Modal logic
  modalTriggers.forEach(trigger => {
    trigger.addEventListener("click", () => {
      // Check for contextual pre-fills
      const serviceContext = trigger.getAttribute("data-srv");
      const doctorContext = trigger.getAttribute("data-doc");
      
      resetBookingModal();
      
      if (serviceContext) {
        bookingData.service = serviceContext;
        selectServiceCard(serviceContext);
      }
      
      if (doctorContext) {
        bookingData.notes = `Preferred Doctor: ${doctorContext}`;
        document.getElementById("book-notes").value = bookingData.notes;
      }
      
      modal.classList.add("open");
      document.body.style.overflow = "hidden"; // Prevent page scrolling
    });
  });

  // Close Modal logic
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = ""; // Re-enable scroll
  }

  modalClose.addEventListener("click", closeModal);
  finishBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Step Reset
  function resetBookingModal() {
    activeStepIdx = 0;
    bookingData = { service: "", date: "", time: "", name: "", phone: "", notes: "" };
    
    // Clear selections
    document.querySelectorAll(".srv-opt-card").forEach(c => c.classList.remove("selected"));
    document.querySelectorAll(".slot-btn").forEach(b => b.classList.remove("selected"));
    document.getElementById("book-date").value = "";
    document.getElementById("book-name").value = "";
    document.getElementById("book-phone").value = "";
    document.getElementById("book-notes").value = "";
    
    // Remove individual field validation markings
    document.getElementById("book-name").parentNode.classList.remove("invalid");
    document.getElementById("book-phone").parentNode.classList.remove("invalid");
    
    // Disable next buttons initially
    document.getElementById("step-1-next").disabled = true;
    document.getElementById("step-2-next").disabled = true;
    
    showStepPane(0);
  }

  // Pre-fill selection card helper
  function selectServiceCard(srvName) {
    const cards = document.querySelectorAll(".srv-opt-card");
    cards.forEach(card => {
      const match = card.getAttribute("data-val") === srvName;
      card.classList.toggle("selected", match);
      if (match) {
        document.getElementById("step-1-next").disabled = false;
      }
    });
  }

  // Render Step Pane
  function showStepPane(index) {
    steps.forEach((pane, idx) => {
      pane.classList.toggle("step-pane-active", idx === index);
    });
    
    progressSteps.forEach((step, idx) => {
      step.classList.toggle("step-active", idx <= index);
    });
    
    activeStepIdx = index;
  }

  // Step 1 Pane: Service Card Choice clicks
  const serviceCards = document.querySelectorAll(".srv-opt-card");
  serviceCards.forEach(card => {
    card.addEventListener("click", () => {
      serviceCards.forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      bookingData.service = card.getAttribute("data-val");
      document.getElementById("step-1-next").disabled = false;
    });
  });

  // Step 2 Pane: Date change & slot clicks
  const dateInput = document.getElementById("book-date");
  const timeSlots = document.querySelectorAll(".slot-btn");
  
  // Prevent selecting past dates
  const today = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("min", today);

  function checkStep2Validity() {
    const hasDate = dateInput.value !== "";
    const hasSlot = bookingData.time !== "";
    document.getElementById("step-2-next").disabled = !(hasDate && hasSlot);
  }

  dateInput.addEventListener("change", () => {
    bookingData.date = dateInput.value;
    checkStep2Validity();
  });

  timeSlots.forEach(slot => {
    slot.addEventListener("click", () => {
      timeSlots.forEach(s => s.classList.remove("selected"));
      slot.classList.add("selected");
      bookingData.time = slot.getAttribute("data-val");
      checkStep2Validity();
    });
  });

  // Step 3 Pane: Validation & Submit check
  const bookNameInput = document.getElementById("book-name");
  const bookPhoneInput = document.getElementById("book-phone");
  const submitBookingBtn = document.getElementById("step-3-submit");

  function validateStep3() {
    let isValid = true;
    
    // Name validation
    const nameVal = bookNameInput.value.trim();
    if (nameVal.length < 2) {
      bookNameInput.parentNode.classList.add("invalid");
      isValid = false;
    } else {
      bookNameInput.parentNode.classList.remove("invalid");
    }

    // Phone validation (Nepali structure checkout: 10 digit cell starting 98/97 or 7-9 digit landline)
    const phoneVal = bookPhoneInput.value.trim().replace(/[-\s]/g, "");
    const phoneRegex = /^(?:(?:\+977|0)?[1-9]\d{6,8}|98\d{8}|97\d{8})$/;
    if (!phoneRegex.test(phoneVal)) {
      bookPhoneInput.parentNode.classList.add("invalid");
      isValid = false;
    } else {
      bookPhoneInput.parentNode.classList.remove("invalid");
    }

    return isValid;
  }

  // Navigation click listeners
  const nextButtons = document.querySelectorAll(".next-step-btn");
  const prevButtons = document.querySelectorAll(".prev-step-btn");

  nextButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      if (activeStepIdx === 2) {
        // Run validations first
        if (!validateStep3()) return;
        
        // Finalize details data
        bookingData.name = bookNameInput.value.trim();
        bookingData.notes = document.getElementById("book-notes").value.trim();
        
        // Generate success pane text summary details
        document.getElementById("summary-treatment").textContent = bookingData.service;
        document.getElementById("summary-datetime").textContent = `${bookingData.date} @ ${bookingData.time}`;
        document.getElementById("summary-patient").textContent = `${bookingData.name} (${bookPhoneInput.value.trim()})`;
        
        showStepPane(3);
      } else {
        showStepPane(activeStepIdx + 1);
      }
    });
  });

  prevButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      showStepPane(activeStepIdx - 1);
    });
  });
  
  // Specific handler to route "Triage Now" buttons inside cards to Emergency section
  const triageBtn = document.querySelector(".go-to-emergency");
  if (triageBtn) {
    triageBtn.addEventListener("click", () => {
      closeModal();
      document.getElementById("emergency").scrollIntoView({ behavior: "smooth" });
    });
  }
}

/* ==========================================================================
   10. Contact Form Submit Mock Validation
   ========================================================================== */
function initContactFormValidation() {
  const form = document.getElementById("contact-form");
  const successBox = document.getElementById("contact-success-msg");
  const resetBtn = document.getElementById("contact-reset-btn");
  
  const nameInput = document.getElementById("contact-name");
  const phoneInput = document.getElementById("contact-phone");
  const serviceInput = document.getElementById("contact-service");

  if (!form || !successBox) return;

  function validateInput(input, condition, errorId) {
    const group = input.parentNode;
    if (condition) {
      group.classList.remove("invalid");
      return true;
    } else {
      group.classList.add("invalid");
      return false;
    }
  }

  // Focus out/blur triggers check
  nameInput.addEventListener("blur", () => {
    validateInput(nameInput, nameInput.value.trim().length >= 2, "name-validation");
  });

  phoneInput.addEventListener("blur", () => {
    const phoneVal = phoneInput.value.trim().replace(/[-\s]/g, "");
    const phoneRegex = /^(?:(?:\+977|0)?[1-9]\d{6,8}|98\d{8}|97\d{8})$/;
    validateInput(phoneInput, phoneRegex.test(phoneVal), "phone-validation");
  });

  // Submit trigger
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const isNameValid = validateInput(nameInput, nameInput.value.trim().length >= 2, "name-validation");
    const phoneVal = phoneInput.value.trim().replace(/[-\s]/g, "");
    const phoneRegex = /^(?:(?:\+977|0)?[1-9]\d{6,8}|98\d{8}|97\d{8})$/;
    const isPhoneValid = validateInput(phoneInput, phoneRegex.test(phoneVal), "phone-validation");
    
    if (isNameValid && isPhoneValid) {
      // Mock submit transition
      form.style.display = "none";
      successBox.style.display = "block";
    }
  });

  // Reset trigger to fill again
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      successBox.style.display = "none";
      form.style.display = "flex";
      
      // Clear visual validation states
      nameInput.parentNode.classList.remove("invalid");
      phoneInput.parentNode.classList.remove("invalid");
    });
  }
}

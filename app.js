/**
 * Blendz By Mora - Main Application
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.location.hash === '#book' && !document.getElementById('booking-form')) {
    window.location.replace('book.html');
    return;
  }

  const bookingForm = document.getElementById('booking-form');
  const resumeCheckout = Boolean(bookingForm && shouldResumeDepositCheckout());
  if (bookingForm && !resumeCheckout) {
    clearPendingAchDeposit();
  }
  if (resumeCheckout) {
    bookingForm.hidden = true;
    document.querySelector('.booking-intro')?.setAttribute('hidden', '');
  }
  if (bookingForm) {
    const sel = document.getElementById('service');
    const params = new URLSearchParams(window.location.search);
    const q = params.get('service');
    if (q && sel && !resumeCheckout) {
      try {
        sel.value = decodeURIComponent(q);
      } catch (_) {}
      history.replaceState(null, '', window.location.pathname);
      sessionStorage.removeItem('booking-service');
    } else if (!resumeCheckout) {
      const stored = sessionStorage.getItem('booking-service');
      if (stored && sel) {
        sel.value = stored;
        sessionStorage.removeItem('booking-service');
      }
    }
    if (window.location.hash === '#book') {
      window.scrollTo(0, 0);
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  initMobileMenu();
  initWorkLightbox();
  initWorkSlideshows();
  initInPageHashScrollOnLoad();
  initNavScroll();
  initDatePicker();
  initBookingForm();
  maybeResumeAchDepositPayment().catch((err) => console.warn('[Blendz] resume deposit', err));
  initAbandonDepositCheckoutOnLeave();
  initTravelNotes();
  initReviewForm();
  loadReviews();
  initGoogleReviewLink();
  initBookingScrollAndHighlight();
  initServiceBookButtons();
});

function trackBooking(name, params) {
  try {
    if (typeof window.trackBookingEvent === 'function') {
      window.trackBookingEvent(name, params);
    }
  } catch (_) {
    /* ignore */
  }
}

function initServiceBookButtons() {
  const header = document.querySelector('.header');
  const headerOffset = () => (header ? header.offsetHeight : 80);

  document.querySelectorAll('.btn-service[data-service]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceValue = btn.getAttribute('data-service');
      const serviceSelect = document.getElementById('service');
      const bookSection = document.getElementById('book');

      if (bookSection) {
        if (serviceSelect && serviceValue) serviceSelect.value = serviceValue;
        const y = bookSection.getBoundingClientRect().top + window.scrollY - headerOffset();
        window.scrollTo({ top: y, behavior: 'smooth' });
        const formRow = serviceSelect?.closest('.form-row');
        if (formRow) {
          setTimeout(() => {
            formRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
            formRow.classList.add('highlight-service');
            setTimeout(() => formRow.classList.remove('highlight-service'), 2000);
          }, 300);
        }
      } else {
        if (serviceValue) sessionStorage.setItem('booking-service', serviceValue);
        window.location.href = 'book.html';
      }
    });
  });
}

function initBookingScrollAndHighlight() {
  const serviceField = document.getElementById('service');
  const bookSection = document.getElementById('book');
  if (!serviceField || !bookSection) return;

  const header = document.querySelector('.header');
  const headerOffset = () => (header ? header.offsetHeight : 80);

  function scrollToBookSection() {
    const y = bookSection.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  if (window.location.hash === '#book') scrollToBookSection();

  document.querySelectorAll('a[href="#book"]:not([data-service])').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const nav = document.querySelector('.nav');
      if (nav) nav.classList.remove('open');

      requestAnimationFrame(() => {
        scrollToBookSection();
      });
      history.pushState(null, '', '#book');
    });
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#book') scrollToBookSection();
  });
}

function initGoogleReviewLink() {
  const link = document.getElementById('google-review-link');
  if (!link) return;
  if (CONFIG.GOOGLE_PLACE_ID) {
    link.href = `https://search.google.com/local/writereview?placeid=${CONFIG.GOOGLE_PLACE_ID}`;
  } else {
    link.href = CONFIG.GOOGLE_REVIEW_URL || 'https://www.google.com/search?q=BlendzByMora&stick=H4sIAAAAAAAA_-NgU1I1qEhMSzUzNzW2tLBMSUlLszS3MqhINTEzNEtJS04xNzA0MTKyWMTK45STmpdS5VTpm1-UCADuQv8zOAAAAA&hl=en';
    link.title = 'Leave a review for Blendz By Mora on Google';
  }
}

function initWorkLightbox() {
  const work = document.querySelector('.work');
  const lightbox = document.getElementById('work-lightbox');
  const lightboxImg = lightbox?.querySelector('img');
  const closeBtn = lightbox?.querySelector('.work-lightbox-close');
  if (!work || !lightbox || !lightboxImg) return;

  const close = () => {
    lightbox.classList.remove('is-open');
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';
  };

  work.addEventListener('click', (e) => {
    const item = e.target.closest('.work-item');
    if (!item) return;
    const img = item.querySelector('img');
    if (!img) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    lightbox.classList.add('is-open');
  });

  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) close();
  });
}

function initWorkSlideshows() {
  const reduced = () => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  };

  const phone = () => {
    try {
      return window.matchMedia('(max-width: 700px)').matches;
    } catch (_) {
      return false;
    }
  };

  document.querySelectorAll('.work-slideshow').forEach((root) => {
    const track = root.querySelector('.work-slideshow-track');
    const group = root.querySelector('.work-slideshow-group');
    if (!track || !group || group.children.length < 2) return;

    if (!reduced() && !phone()) {
      const clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('button').forEach((btn) => btn.setAttribute('tabindex', '-1'));
      track.appendChild(clone);
      // Same seconds per photo as the fashion row (10 photos in 70s).
      track.style.animationDuration = `${group.children.length * 7}s`;
    }

    const syncPause = () => {
      const lightboxOpen = document.getElementById('work-lightbox')?.classList.contains('is-open');
      root.classList.toggle('is-paused', document.hidden || lightboxOpen);
    };

    document.addEventListener('visibilitychange', syncPause);
    const lightbox = document.getElementById('work-lightbox');
    if (lightbox) {
      new MutationObserver(syncPause).observe(lightbox, { attributes: true, attributeFilter: ['class'] });
    }
    syncPause();
  });
}

// Mobile menu toggle
function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', () => nav.classList.toggle('open'));
  }
}

/** Re-scroll to #fragment (respects html scroll-padding-top). Safe to call multiple times as layout changes. */
function alignScrollToHashTarget(behavior = 'auto') {
  const h = window.location.hash;
  if (!h || h.length < 2 || h === '#book') return;
  const id = decodeURIComponent(h.slice(1));
  const el = document.getElementById(id);
  if (!el) return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: 'start', behavior });
    });
  });
}

/** Direct visits (e.g. FAQ → index.html#contact): align early, again after assets, and after reviews inject (see loadReviews). */
function initInPageHashScrollOnLoad() {
  alignScrollToHashTarget('auto');
  if (window.location.hash && window.location.hash !== '#book') {
    window.addEventListener('load', () => alignScrollToHashTarget('auto'), { once: true });
  }
}

// Nav scroll: scrollIntoView respects html scroll-padding-top (fixed header)
function initNavScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const targetId = href.slice(1);
    if (targetId === 'book') return;
    const target = document.getElementById(targetId);
    if (!target) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      const nav = document.querySelector('.nav');
      if (nav) nav.classList.remove('open');

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        });
      });
      history.pushState(null, '', href);
    });
  });
}

// Date picker: visible calendar, Mon-Sat only, min = today
let flatpickrInstance = null;

const BOOKING_TIME_SLOTS = ['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM'];

/** Bumps when date cleared / new request — stale async Supabase responses must not repaint the time list */
let updateTimeSlotsSeq = 0;

function getBookingTimezone() {
  try {
    const tz = typeof CONFIG !== 'undefined' && CONFIG.BOOKING_TIMEZONE;
    return tz && String(tz).trim() ? String(tz).trim() : 'America/Los_Angeles';
  } catch (_) {
    return 'America/Los_Angeles';
  }
}

/** YYYY-MM-DD for "today" in BOOKING_TIMEZONE (must match slot logic; not device local date). */
function bookingZoneTodayStr() {
  try {
    const p = zonedWallClockParts(Date.now(), getBookingTimezone());
    if (!p || [p.y, p.mo, p.d].some((n) => Number.isNaN(n))) {
      return calendarDateStr(new Date());
    }
    return `${p.y}-${String(p.mo).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
  } catch (_) {
    return calendarDateStr(new Date());
  }
}

/** Keep Flatpickr minDate aligned with Vegas calendar (fixes Chrome vs Safari / preview vs device). */
function syncFlatpickrMinDateToBookingZone() {
  if (!flatpickrInstance) return;
  try {
    flatpickrInstance.set('minDate', bookingZoneTodayStr());
  } catch (_) {}
}

/** Calendar parts for an instant in a given IANA zone (for slot math) */
function zonedWallClockParts(utcMs, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  });
  const parts = {};
  fmt.formatToParts(new Date(utcMs)).forEach((x) => {
    if (x.type !== 'literal') parts[x.type] = x.value;
  });
  return {
    y: parseInt(parts.year, 10),
    mo: parseInt(parts.month, 10),
    d: parseInt(parts.day, 10),
    h: parseInt(parts.hour, 10),
    min: parseInt(parts.minute, 10),
  };
}

/**
 * UTC epoch ms for when the wall clock reads (Y-M-D, hour24:minute) in `timeZone`.
 */
function utcMsForZonedWallClock(dateStr, hour24, minute, timeZone) {
  const norm = normalizeDateStr(dateStr);
  const [y, mo, d] = norm.split('-').map(Number);
  if (!norm || [y, mo, d].some((n) => Number.isNaN(n))) return NaN;
  const key = (yy, m, dd, hh, mm) => yy * 1e8 + m * 1e6 + dd * 1e4 + hh * 100 + mm;
  const target = key(y, mo, d, hour24, minute);
  let lo = Date.UTC(y, mo - 1, d, 0, 0, 0) - 14 * 3600000;
  let hi = Date.UTC(y, mo - 1, d, 23, 59, 59) + 14 * 3600000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const p = zonedWallClockParts(mid, timeZone);
    const cur = key(p.y, p.mo, p.d, p.h, p.min);
    if (cur === target) return Math.floor(mid);
    if (cur < target) lo = mid;
    else hi = mid;
  }
  return NaN;
}

function parseTimeLabelToHour24Minute(timeLabel) {
  const m = timeLabel.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return { h, min };
}

/** Instant (UTC) when appointment slot starts — uses BOOKING_TIMEZONE (Las Vegas) */
function parseSlotDateTime(dateStr, timeLabel) {
  const norm = normalizeDateStr(dateStr);
  if (!norm) return new Date(NaN);
  const hm = parseTimeLabelToHour24Minute(timeLabel);
  if (!hm) return new Date(NaN);
  const tz = getBookingTimezone();
  try {
    const ms = utcMsForZonedWallClock(norm, hm.h, hm.min, tz);
    if (Number.isNaN(ms)) return new Date(NaN);
    return new Date(ms);
  } catch (err) {
    console.warn('BOOKING_TIMEZONE parse failed, using device local time:', err);
    const parts = norm.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return new Date(NaN);
    const [y, mo, d] = parts;
    return new Date(y, mo - 1, d, hm.h, hm.min, 0, 0);
  }
}

function clearSelectionIfDayFullyClosed() {
  if (!flatpickrInstance) return;
  const dateInput = document.getElementById('date');
  if (!dateInput) return;
  const raw = flatpickrInstance.input.value || dateInput.value;
  const ds = normalizeDateStr(raw);
  if (!ds || dayHasAnyBookableSlot(ds)) return;
  flatpickrInstance.clear();
  updateTimeSlots('');
}

function initDatePicker() {
  const dateInput = document.getElementById('date');
  if (!dateInput) return;

  const timeSelect = document.getElementById('time');
  if (timeSelect) {
    timeSelect.innerHTML = '<option value="">Select a date first</option>';
  }

  const blackoutSet = new Set(CONFIG.BLACKOUT_DATES || []);
  const exceptionSet = new Set(CONFIG.BLACKOUT_EXCEPTIONS || []);
  const range = CONFIG.BLACKOUT_RANGE;
  const blockWeekdays = new Set(range?.blockWeekdays || []);

  function flatpickrDateStr(selectedDates, dateStr) {
    if (dateStr && typeof dateStr === 'string') return normalizeDateStr(dateStr);
    if (selectedDates && selectedDates[0]) return calendarDateStr(selectedDates[0]);
    return '';
  }

  function flatpickrCellDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  flatpickrInstance = flatpickr(dateInput, {
    dateFormat: 'Y-m-d',
    minDate: bookingZoneTodayStr(),
    disable: [
      function (date) {
        try {
          const dateStr = flatpickrCellDateStr(date);
          if (exceptionSet.has(dateStr)) return false;
          if (blackoutSet.has(dateStr)) return true;
          if (range?.start && range?.end && blockWeekdays.size) {
            if (dateStr >= range.start && dateStr <= range.end && blockWeekdays.has(date.getDay())) return true;
          }
          const vegasToday = bookingZoneTodayStr();
          if (dateStr < vegasToday) return true;
          // Any calendar day with zero bookable slots (past times, or after ~3pm for last 4pm slot + 1hr rule)
          if (!dayHasAnyBookableSlot(dateStr)) return true;
          return false;
        } catch (err) {
          console.warn('Date disable check failed:', err);
          return true;
        }
      },
    ],
    onChange: function (selectedDates, dateStr) {
      const ds = flatpickrDateStr(selectedDates, dateStr);
      updateTimeSlots(ds || '');
    },
    onClose: function (selectedDates, dateStr) {
      const ds = flatpickrDateStr(selectedDates, dateStr);
      updateTimeSlots(ds || '');
    },
    onOpen: function () {
      syncFlatpickrMinDateToBookingZone();
      try {
        flatpickrInstance.redraw();
      } catch (_) {}
      clearSelectionIfDayFullyClosed();
    },
    onMonthChange: function () {
      try {
        flatpickrInstance.redraw();
      } catch (_) {}
    },
    onYearChange: function () {
      try {
        flatpickrInstance.redraw();
      } catch (_) {}
    },
    onReady: function (selectedDates, dateStr) {
      syncFlatpickrMinDateToBookingZone();
      const ds = flatpickrDateStr(selectedDates, dateStr);
      updateTimeSlots(ds || '');
    },
  });

  // If flatpickr hooks miss (some browsers), sync when the date field value changes
  dateInput.addEventListener('change', () => {
    const v = normalizeDateStr(dateInput.value);
    if (v) updateTimeSlots(v);
  });
  dateInput.addEventListener('input', () => {
    const v = normalizeDateStr(dateInput.value);
    if (v) updateTimeSlots(v);
  });

  // Refresh times + calendar disable state (e.g. crossing 3:01pm closes same-day booking)
  setInterval(() => {
    if (!flatpickrInstance) return;
    syncFlatpickrMinDateToBookingZone();
    const el = document.getElementById('date');
    const raw = flatpickrInstance.input.value || el?.value;
    const ds = normalizeDateStr(raw);
    if (ds) updateTimeSlots(ds);
    clearSelectionIfDayFullyClosed();
    try {
      flatpickrInstance.redraw();
    } catch (_) {}
  }, 30000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    syncFlatpickrMinDateToBookingZone();
    const raw = flatpickrInstance?.input?.value || dateInput.value;
    const ds = normalizeDateStr(raw);
    if (ds) updateTimeSlots(ds);
    clearSelectionIfDayFullyClosed();
    try {
      flatpickrInstance?.redraw();
    } catch (_) {}
  });
}

/** YYYY-MM-DD in local timezone */
function calendarDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Flatpickr / input may return 2026-3-19 vs 2026-03-19 — must match for "is today" */
function normalizeDateStr(str) {
  if (!str || typeof str !== 'string') return '';
  const m = str.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return str.trim();
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
}

/** At least one slot on this calendar date is still bookable (>=1 hr from now, Vegas-local times) */
function dayHasAnyBookableSlot(dateStr) {
  const norm = normalizeDateStr(dateStr);
  return BOOKING_TIME_SLOTS.some((t) => slotHasOneHourLead(norm, t));
}

/** True if slot starts at least 1 hour from now (any date — past slots fail automatically) */
function slotHasOneHourLead(dateStr, timeLabel) {
  const slot = parseSlotDateTime(dateStr, timeLabel);
  if (Number.isNaN(slot.getTime())) return false;
  return slot.getTime() - Date.now() >= 60 * 60 * 1000;
}

function getConfigBlockedTimes(dateStr) {
  const norm = normalizeDateStr(dateStr);
  if (!norm || typeof CONFIG === 'undefined') return [];
  const times = [];
  for (const entry of CONFIG.BLOCKED_SLOTS || []) {
    if (normalizeDateStr(entry?.date) !== norm) continue;
    for (const t of entry.times || []) {
      const slot = String(t || '').trim();
      if (slot && BOOKING_TIME_SLOTS.includes(slot)) times.push(slot);
    }
  }
  return times;
}

// Fetch booked slots; disable past slots and slots <1 hr away (last slot 4pm → same-day closes after ~3pm)
async function updateTimeSlots(dateStr) {
  const timeSelect = document.getElementById('time');
  if (!timeSelect) return;
  if (!dateStr) {
    updateTimeSlotsSeq++;
    timeSelect.innerHTML = '<option value="">Select a date first</option>';
    return;
  }

  dateStr = normalizeDateStr(dateStr);
  if (!dateStr) {
    updateTimeSlotsSeq++;
    timeSelect.innerHTML = '<option value="">Select a date first</option>';
    return;
  }

  // Keep selection when the same date is refreshed (30s timer, visibility, autofill) — rebuild would clear it otherwise.
  const preservedTime = (timeSelect.value || '').trim();

  const requestId = ++updateTimeSlotsSeq;
  const allSlots = BOOKING_TIME_SLOTS;

  let booked = [];
  if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY) {
    try {
      const supabaseClient = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
      const { data, error: slotErr } = await supabaseClient.rpc('get_booked_times', { p_date: dateStr });
      if (slotErr) {
        console.warn('get_booked_times RPC failed (run sql/rls_secure_anon_access.sql in Supabase):', slotErr);
      }
      booked = (data || []).map((row) => row.slot_time).filter(Boolean);
    } catch (err) {
      console.warn('Supabase not configured or error:', err);
    }
  }

  booked = [...new Set([...booked, ...getConfigBlockedTimes(dateStr)])];

  if (requestId !== updateTimeSlotsSeq) return;

  timeSelect.innerHTML = '<option value="">Select a time</option>';
  let anyEnabled = false;

  allSlots.forEach((t) => {
    const taken = booked.includes(t);
    const slotOk = slotHasOneHourLead(dateStr, t);
    const unavailable = taken || !slotOk;
    if (!unavailable) anyEnabled = true;

    const slotMs = parseSlotDateTime(dateStr, t).getTime();
    const inPast = !Number.isNaN(slotMs) && slotMs < Date.now();

    const opt = document.createElement('option');
    opt.value = t;
    let label = t;
    if (taken) label = `${t} — Booked`;
    else if (!slotOk) label = inPast ? `${t} — Past` : `${t} — Need 1 hr notice`;
    opt.textContent = label;
    opt.disabled = unavailable;
    timeSelect.appendChild(opt);
  });

  if (!anyEnabled) {
    timeSelect.innerHTML = '<option value="">No times available — choose another date</option>';
    return;
  }

  if (preservedTime) {
    const stillOk = Array.from(timeSelect.options).some(
      (o) => o.value === preservedTime && !o.disabled
    );
    if (stillOk) timeSelect.value = preservedTime;
  }
}

/** Optional hint inserted when the user selects Travel: Yes; never re-added on submit if they remove it. */
const BOOKING_TRAVEL_NOTES_PREFIX =
  'Travel was requested ($50 Las Vegas travel fee) — please provide your location/address. ';

function stripAllBookingTravelPrefixes(raw) {
  let t = String(raw || '');
  const removable = [
    BOOKING_TRAVEL_NOTES_PREFIX,
    'Travel was requested — please provide your location/address. ',
    'Travel requested — please include your location/address. ',
    'Travel requested. ',
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of removable) {
      if (t.startsWith(p)) {
        t = t.slice(p.length);
        changed = true;
      }
    }
  }
  return t.trim();
}

function initTravelNotes() {
  const travelSelect = document.getElementById('travel');
  const notesField = document.getElementById('notes');
  if (!travelSelect || !notesField) return;

  travelSelect.addEventListener('change', () => {
    const rest = stripAllBookingTravelPrefixes(notesField.value);
    if (travelSelect.value === 'Yes') {
      notesField.value = rest
        ? BOOKING_TRAVEL_NOTES_PREFIX + rest
        : BOOKING_TRAVEL_NOTES_PREFIX.trim();
    } else {
      notesField.value = rest;
    }
  });
}

// Booking form — contact validation (reduces fake / mistyped email & phone)
const BOOKING_DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'guerrillamail.com',
  'yopmail.com',
  '10minutemail.com',
  'trashmail.com',
  'maildrop.cc',
  'sharklasers.com',
  'getnada.com',
  'mohmal.com',
  'fakeinbox.com',
  'dispostable.com',
  'throwaway.email',
  'temp-mail.io',
  'emailondeck.com',
]);

function normalizeUsPhoneDigits(input) {
  const d = String(input || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('1')) return d.slice(1);
  if (d.length === 10) return d;
  return null;
}

function validateUsPhoneNanp(digits) {
  if (!digits || digits.length !== 10) return false;
  if (new Set(digits).size === 1) return false;
  if (digits[0] === '0' || digits[0] === '1') return false;
  if (digits[3] === '0' || digits[3] === '1') return false;
  return true;
}

function formatUsPhonePretty(digits) {
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function validateBookingEmail(raw) {
  const email = String(raw || '')
    .trim()
    .toLowerCase();
  if (!email || email.length > 254) return { ok: false, message: 'Enter a valid email address.' };
  const at = email.indexOf('@');
  if (at < 1) return { ok: false, message: 'Enter a valid email address.' };
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!local || !domain || domain.includes('..') || domain.startsWith('.') || domain.endsWith('.')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const labels = domain.split('.');
  if (labels.length < 2) {
    return { ok: false, message: 'Use an email with a real domain (e.g. gmail.com).' };
  }
  const tld = labels[labels.length - 1];
  if (tld.length < 2 || !/^[a-z]+$/i.test(tld)) {
    return { ok: false, message: 'Use a real email address (the part after @ needs a normal domain).' };
  }
  if (labels.length === 2 && /^[0-9]+$/.test(labels[0])) {
    return {
      ok: false,
      message: 'That email doesn’t look valid. Use a real provider (Gmail, iCloud, Yahoo, etc.).',
    };
  }
  if (BOOKING_DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return { ok: false, message: 'Please use a personal or work email, not a temporary inbox.' };
  }
  if (/^example\.(com|org|net)$/i.test(domain) || domain === 'localhost') {
    return { ok: false, message: 'Enter a real email you check regularly.' };
  }
  if (!/^[a-z0-9._%+\-]+$/i.test(local) || local.length > 64) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  return { ok: true, email };
}

function validateBookingName(raw) {
  const name = String(raw || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 120) {
    return { ok: false, message: 'Please enter your full name.' };
  }
  const letters = name.replace(/[^a-zA-Z\u00C0-\u024F]/g, '');
  if (letters.length < 2) {
    return { ok: false, message: 'Please enter a real name (letters).' };
  }
  return { ok: true, name };
}

function validateBookingContactFields({ name, email, emailConfirm, phone }) {
  const n = validateBookingName(name);
  if (!n.ok) return n;
  const e = validateBookingEmail(email);
  if (!e.ok) return e;
  const confirmTrim = String(emailConfirm ?? '')
    .trim()
    .toLowerCase();
  if (confirmTrim !== e.email) {
    return { ok: false, message: 'Email and “Confirm email” must match.' };
  }
  const digits = normalizeUsPhoneDigits(phone);
  if (!digits) {
    return { ok: false, message: 'Enter a valid U.S. phone number (10 digits, or 11 starting with 1).' };
  }
  if (!validateUsPhoneNanp(digits)) {
    return {
      ok: false,
      message: 'That U.S. phone number doesn’t look valid. Check the area code and number.',
    };
  }
  return {
    ok: true,
    email: e.email,
    phoneFormatted: formatUsPhonePretty(digits),
    nameDisplay: n.name,
  };
}

const BOOKING_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomBookingCaptchaString(len) {
  let s = '';
  for (let i = 0; i < len; i++) {
    s += BOOKING_CAPTCHA_CHARS[Math.floor(Math.random() * BOOKING_CAPTCHA_CHARS.length)];
  }
  return s;
}

function drawBookingCaptchaCanvas(canvas, text) {
  if (!canvas || !canvas.getContext || !text) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = `rgba(201, 169, 98, ${0.08 + Math.random() * 0.12})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.lineTo(Math.random() * w, Math.random() * h);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(200, 190, 170, ${0.05 + Math.random() * 0.08})`;
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.5 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const fontSize = 26;
  ctx.font = `bold ${fontSize}px Montserrat, system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i++) {
    ctx.save();
    const x = 18 + i * 34;
    const y = h / 2 + (Math.random() - 0.5) * 10;
    ctx.translate(x, y);
    ctx.rotate((Math.random() - 0.5) * 0.55);
    ctx.fillStyle = `rgba(230, 210, 170, ${0.75 + Math.random() * 0.25})`;
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
}

// Booking form submit
/** Public IP as seen by Netlify; empty if unavailable (e.g. static file open, or function cold). */
async function fetchClientIpForBooking() {
  try {
    const res = await fetch('/.netlify/functions/client-ip', {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (!res.ok) return '';
    const data = await res.json();
    const ip = typeof data.ip === 'string' ? data.ip.trim() : '';
    if (!ip || ip.length > 45) return '';
    if (!/^[\d.a-fA-F:]+$/i.test(ip)) return '';
    return ip;
  } catch {
    return '';
  }
}

/** Parse service price from option label (e.g. "Soft Glam - $120" → 12000 cents). */
function parseBookingServicePriceCents(serviceLabel) {
  const matches = [...String(serviceLabel || '').matchAll(/\$(\d+(?:\.\d{2})?)/g)];
  if (!matches.length) return null;
  const dollars = parseFloat(matches[matches.length - 1][1]);
  if (!Number.isFinite(dollars) || dollars <= 0) return null;
  return Math.round(dollars * 100);
}

function formatUsd(cents) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function cardProcessingFeePercent() {
  return Number(CONFIG.SQUARE_CARD_PROCESSING_FEE_PERCENT ?? 3.3);
}

function cardProcessingFeeFixedCents() {
  return Number(CONFIG.SQUARE_CARD_PROCESSING_FEE_FIXED_CENTS ?? 30);
}

function cardProcessingFeeCents(baseCents) {
  const base = Math.max(0, Math.round(Number(baseCents) || 0));
  if (base < 1) return 0;
  return Math.round(base * (cardProcessingFeePercent() / 100)) + cardProcessingFeeFixedCents();
}

function cardChargeTotalCents(baseCents) {
  const base = Math.max(0, Math.round(Number(baseCents) || 0));
  return base + cardProcessingFeeCents(base);
}

function cardProcessingFeeLabel() {
  const fixed = cardProcessingFeeFixedCents();
  return `${cardProcessingFeePercent()}% + ${formatUsd(fixed)}`;
}

function squareWebSdkUrl() {
  const env = String(CONFIG.SQUARE_ENVIRONMENT || 'production').toLowerCase();
  return env === 'sandbox'
    ? 'https://sandbox.web.squarecdn.com/v1/square.js'
    : 'https://web.squarecdn.com/v1/square.js';
}

function loadSquareWebSdk() {
  if (window.Square) return Promise.resolve();
  if (window.__bbmSquareSdkPromise) return window.__bbmSquareSdkPromise;
  window.__bbmSquareSdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = squareWebSdkUrl();
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Square payments'));
    document.head.appendChild(script);
  });
  return window.__bbmSquareSdkPromise;
}

let bbmSquareCard = null;
let bbmSquarePayments = null;
let bbmSquareAch = null;
let bbmAchTransactionId = null;
let bbmSquareGooglePay = null;
let bbmSquareApplePay = null;

const BBM_PENDING_DEPOSIT_KEY = 'bbm_pending_deposit';

function centsToSquareAmount(cents) {
  return (Number(cents) / 100).toFixed(2);
}

async function destroySquareWallets() {
  if (bbmSquareGooglePay) {
    try {
      await bbmSquareGooglePay.destroy();
    } catch (_) {
      /* ignore */
    }
    bbmSquareGooglePay = null;
  }
  if (bbmSquareApplePay) {
    try {
      await bbmSquareApplePay.destroy();
    } catch (_) {
      /* ignore */
    }
    bbmSquareApplePay = null;
  }
}

function buildDepositPaymentRequest(payments, { depositBaseCents, depositFeeCents, depositCardChargeCents, pct }) {
  const lineItems = [{ amount: centsToSquareAmount(depositBaseCents), label: `Deposit (${pct}%)` }];
  if (depositFeeCents > 0) {
    lineItems.push({ amount: centsToSquareAmount(depositFeeCents), label: 'Processing fee' });
  }
  return payments.paymentRequest({
    countryCode: 'US',
    currencyCode: 'USD',
    total: {
      amount: centsToSquareAmount(depositCardChargeCents),
      label: 'Deposit total',
    },
    lineItems,
  });
}

function isApplePayBrowserSupported() {
  if (typeof window.ApplePaySession === 'undefined') return false;
  const ua = navigator.userAgent;
  const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Chromium|Edg|OPR|Firefox|FxiOS/i.test(ua);
  if (!isSafari) return false;
  try {
    return window.ApplePaySession.canMakePayments();
  } catch {
    return false;
  }
}

async function mountSquareWalletButtons({
  payments,
  googlePayContainer,
  applePayButton,
  applePayHint,
  walletWrap,
  depositBaseCents,
  depositFeeCents,
  depositCardChargeCents,
  pct,
}) {
  await destroySquareWallets();
  googlePayContainer.innerHTML = '';
  googlePayContainer.hidden = false;
  applePayButton.hidden = true;
  applePayButton.style.display = 'none';
  let walletAvailable = false;

  const paymentRequest = buildDepositPaymentRequest(payments, {
    depositBaseCents,
    depositFeeCents,
    depositCardChargeCents,
    pct,
  });

  try {
    const googlePay = await payments.googlePay(paymentRequest);
    await googlePay.attach(googlePayContainer, {
      buttonColor: 'black',
      buttonType: 'long',
      buttonSizeMode: 'fill',
      buttonRadius: 6,
    });
    bbmSquareGooglePay = googlePay;
    walletAvailable = true;
  } catch (err) {
    console.warn('[Blendz] Google Pay unavailable', err);
    googlePayContainer.hidden = true;
  }

  try {
    if (isApplePayBrowserSupported()) {
      const applePay = await payments.applePay(paymentRequest);
      bbmSquareApplePay = applePay;
      applePayButton.hidden = false;
      applePayButton.style.display = 'block';
      walletAvailable = true;
    }
  } catch (err) {
    console.warn('[Blendz] Apple Pay unavailable', err);
    applePayButton.hidden = true;
    applePayButton.style.display = 'none';
  }

  if (applePayHint) {
    applePayHint.hidden = !walletAvailable || !applePayButton.hidden;
  }

  walletWrap.hidden = !walletAvailable;
  return walletAvailable;
}

function formatBookedServiceLabel(serviceLabel) {
  const raw = String(serviceLabel || '').trim();
  const withoutPrice = raw.replace(/\s*[—–-]\s*\$[\d,.]+.*$/, '').trim();
  return withoutPrice || raw;
}

const CURRENT_SERVICE_MATCHERS = [
  {
    test: /bridal\s*trial.*rehearsal.*day\s*of/i,
    label: 'Bridal Trial + Rehearsal Dinner Glam + Day of Bridal Glam + Custom Touch-up Kit - $600',
  },
  {
    test: /bridal\s*glam.*bridal\s*trial/i,
    label: 'Bridal Glam + Bridal Trial + Custom Touch Up Kit - $500',
  },
  {
    test: /bridal\s*glam.*rehearsal/i,
    label: 'Bridal Glam + Rehearsal Dinner Glam - $400',
  },
  { test: /day[-\s]?of\s*bridal/i, label: 'Day-of Bridal Makeup - $300' },
  { test: /bridesmaid/i, label: 'Bridesmaid Glam - $140' },
  { test: /mother of the bride/i, label: 'Mother of the Bride Glam - $140' },
  { test: /mother of the groom/i, label: 'Mother of the Groom Glam - $140' },
  { test: /soft\s*glams?/i, label: 'Soft Glam - $120' },
  { test: /full\s*glams?/i, label: 'Full Glam - $160' },
];

function formatReviewServiceLabel(serviceLabel) {
  const raw = String(serviceLabel || '').trim();
  if (!raw) return '';
  const match = CURRENT_SERVICE_MATCHERS.find((entry) => entry.test.test(raw));
  return match ? match.label : raw;
}

function formatBookedDateLabel(dateStr) {
  const norm = normalizeDateStr(dateStr);
  if (!norm) return String(dateStr || '').trim();
  const [year, month, day] = norm.split('-').map(Number);
  const dt = new Date(year, month - 1, day);
  if (Number.isNaN(dt.getTime())) return String(dateStr || '').trim();
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function showBookedConfirmationPage({ serviceLabel, date, time, achPending }) {
  const section = document.querySelector('section.booking');
  const title = section?.querySelector('h2');
  if (title) title.textContent = achPending ? 'Transfer submitted' : "You're booked";
  document.querySelector('.booking-intro')?.setAttribute('hidden', '');
  const form = document.getElementById('booking-form');
  if (form) form.hidden = true;

  const wrap = document.getElementById('booking-confirmed');
  const details = wrap?.querySelector('.booking-confirmed-details');
  if (!wrap || !details) return;
  details.replaceChildren();
  const rows = [
    ['Glam', formatBookedServiceLabel(serviceLabel)],
    ['Date', formatBookedDateLabel(date)],
    ['Time', String(time || '').trim()],
  ].filter(([, value]) => value);
  for (const [label, value] of rows) {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    details.append(dt, dd);
  }
  wrap.hidden = false;
}

function appendDepositSuccess(status, payBox, data, bookingDetails = {}) {
  trackBooking('booking_payment_success', {
    payment_method: bookingDetails.paymentMethod || (data.achPending ? 'ach' : 'card'),
    service: bookingDetails.serviceLabel || '',
  });
  showBookedConfirmationPage({
    serviceLabel: bookingDetails.serviceLabel,
    date: bookingDetails.date,
    time: bookingDetails.time,
    achPending: data.achPending === true,
  });
  status.textContent = '';
  const done = document.createElement('p');
  let doneText = renderDepositSuccessMessage(data);
  if (data.emailSent) doneText += ' A confirmation has been sent to your email.';
  if (data.smsSent) doneText += ' You will also receive a confirmation text.';
  done.className = 'booking-deposit-done';
  done.textContent = doneText;
  status.appendChild(done);
  payBox.remove();
}

async function tokenizeSquareWallet(wallet) {
  const tokenResult = await wallet.tokenize();
  if (tokenResult.status !== 'OK' || !tokenResult.token) {
    const detail =
      tokenResult.errors?.[0]?.message || 'Wallet payment was not completed. Try again or use your card.';
    throw new Error(detail);
  }
  return tokenResult.token;
}

async function getSquarePayments() {
  await loadSquareWebSdk();
  const appId = String(CONFIG.SQUARE_APPLICATION_ID || '').trim();
  const locationId = String(CONFIG.SQUARE_LOCATION_ID || '').trim();
  if (!appId || !locationId) throw new Error('Square payments not configured');
  if (!bbmSquarePayments) {
    bbmSquarePayments = window.Square.payments(appId, locationId);
  }
  return bbmSquarePayments;
}

async function ensureSquareAch(transactionId) {
  const payments = await getSquarePayments();
  if (bbmSquareAch && bbmAchTransactionId === transactionId) return bbmSquareAch;
  if (bbmSquareAch) {
    try {
      await bbmSquareAch.destroy();
    } catch (_) {
      /* ignore */
    }
    bbmSquareAch = null;
    bbmAchTransactionId = null;
  }
  const redirectURI = `${window.location.origin}${window.location.pathname}`;
  bbmSquareAch = await payments.ach({ redirectURI, transactionId });
  bbmAchTransactionId = transactionId;
  return bbmSquareAch;
}

function tokenizeAchPayment(ach, { accountHolderName, amountCents }) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      ach.removeEventListener('ontokenization', onToken);
      fn(val);
    };
    const onToken = (event) => {
      const { tokenResult, error } = event.detail || {};
      if (error) {
        return finish(reject, new Error(String(error)));
      }
      if (tokenResult?.status === 'OK' && tokenResult.token) {
        return finish(resolve, tokenResult.token);
      }
      finish(reject, new Error('Bank authorization was not completed.'));
    };
    ach.addEventListener('ontokenization', onToken);
    ach
      .tokenize({
        intent: 'CHARGE',
        accountHolderName,
        amount: (amountCents / 100).toFixed(2),
        currency: 'USD',
      })
      .catch((err) => finish(reject, err instanceof Error ? err : new Error('Bank payment failed')));
  });
}

function savePendingAchDeposit(data) {
  const payload = JSON.stringify(data);
  try {
    sessionStorage.setItem(BBM_PENDING_DEPOSIT_KEY, payload);
  } catch (_) {
    /* ignore */
  }
  try {
    localStorage.setItem(BBM_PENDING_DEPOSIT_KEY, payload);
  } catch (_) {
    /* ignore */
  }
  try {
    if (/book\.html$/i.test(window.location.pathname) && window.location.hash !== '#pay') {
      window.history.replaceState({}, '', window.location.pathname + window.location.search + '#pay');
    }
  } catch (_) {
    /* ignore */
  }
}

function clearPendingAchDeposit() {
  try {
    sessionStorage.removeItem(BBM_PENDING_DEPOSIT_KEY);
  } catch (_) {
    /* ignore */
  }
  try {
    localStorage.removeItem(BBM_PENDING_DEPOSIT_KEY);
  } catch (_) {
    /* ignore */
  }
  try {
    if (window.location.hash === '#pay') {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  } catch (_) {
    /* ignore */
  }
}

function readPendingAchDeposit() {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const raw = store.getItem(BBM_PENDING_DEPOSIT_KEY);
      if (!raw) continue;
      const data = JSON.parse(raw);
      if (data && data.bookingId) return data;
    } catch (_) {
      /* ignore */
    }
  }
  return null;
}

function isBookingPageReload() {
  try {
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type) return nav.type === 'reload';
  } catch (_) {
    /* ignore */
  }
  try {
    return typeof performance !== 'undefined' && performance.navigation && performance.navigation.type === 1;
  } catch (_) {
    /* ignore */
  }
  return false;
}

function isAchDepositReturn() {
  return Boolean(new URLSearchParams(window.location.search).get('transactionId'));
}

/** Only a browser refresh of checkout restores the deposit step. */
function shouldResumeDepositCheckout() {
  if (!readPendingAchDeposit()?.bookingId) return false;
  if (isAchDepositReturn()) return true;
  return isBookingPageReload();
}

function initAbandonDepositCheckoutOnLeave() {
  if (!document.getElementById('booking-form')) return;

  const restartBooking = () => {
    clearPendingAchDeposit();
    window.location.replace('book.html');
  };

  const isSameTabSiteLink = (a, href) => {
    if (!a || !href) return false;
    if (a.target === '_blank' || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
    if (href.startsWith('#')) return false;
    if (/^https?:/i.test(href) && !/blendzbymora\.com/i.test(href)) return false;
    return true;
  };

  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (!isSameTabSiteLink(a, href)) return;
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const onCheckout = Boolean(document.querySelector('.booking-deposit-pay'));
      const isBookLink = /book\.html/i.test(href) || a.classList.contains('nav-book');
      if (!onCheckout && !readPendingAchDeposit()?.bookingId && !isBookLink) return;
      clearPendingAchDeposit();
      if (isBookLink) {
        e.preventDefault();
        restartBooking();
      }
    });
  });
}

function stripAchRedirectQuery() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('transactionId')) return;
  params.delete('transactionId');
  const qs = params.toString();
  window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
}

async function submitDepositPayment({ bookingId, sourceId, attemptId, paymentMethod }) {
  const res = await fetch('/.netlify/functions/square-deposit-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ bookingId, sourceId, attemptId, paymentMethod }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Payment failed. Please try again.');
  }
  return data;
}

function renderDepositSuccessMessage(data) {
  const balanceNote =
    'The remaining 50% is due on your appointment date (or before). We accept card, cash, and Zelle.';
  const achPending = data.achPending === true;
  const paidByAch = data.paymentMethod === 'ach';
  if (achPending) {
    return (
      'Your 50% deposit is submitted by bank transfer. This date and time are reserved for you while the transfer completes (typically 2–3 business days). ' +
      `Square will email you an invoice for the remaining balance. ${balanceNote}`
    );
  }
  if (paidByAch) {
    return (
      'Your 50% deposit is paid by bank transfer. This date and time are confirmed and reserved for you. ' +
      `Square will email you an invoice for the remaining balance. ${balanceNote}`
    );
  }
  return (
    'Your 50% deposit is paid. This date and time are confirmed and reserved for you. ' +
    `Square will email you an invoice for the remaining balance. ${balanceNote}`
  );
}

/** Hide Square's leftover iframe hints; we show errors under Pay only when tokenize fails. */
function squareHideInlineMessages() {
  const hidden = { color: '#111111', fontSize: '0px' };
  return {
    '.message-text': hidden,
    '.message-icon': hidden,
    '.message-text.is-error': hidden,
    '.message-icon.is-error': hidden,
  };
}

/** Square card form — dark fields matching the booking form; gold focus. */
function squareDepositCardStyle() {
  const gold = '#c9a962';
  const muted = '#a0a0a0';
  const text = '#f5f5f5';
  const fieldBg = '#141414';
  const border = '#2a2a2a';
  return {
    input: {
      color: text,
      backgroundColor: fieldBg,
      fontSize: '16px',
      fontFamily: 'Montserrat, sans-serif',
    },
    'input::placeholder': {
      color: muted,
    },
    'input.is-focus': {
      color: text,
      backgroundColor: fieldBg,
    },
    'input.is-error': {
      color: text,
    },
    ...squareHideInlineMessages(),
    '.input-container': {
      borderColor: border,
      borderRadius: '4px',
      backgroundColor: fieldBg,
    },
    '.input-container.is-focus': {
      borderColor: gold,
    },
    '.input-container.is-error': {
      borderColor: gold,
    },
  };
}

/** Minimal styles if Square rejects the full dark theme object. */
function squareDepositCardStyleFallback() {
  return {
    input: {
      color: '#1a1a1a',
      fontSize: '16px',
    },
    '.input-container': {
      borderColor: '#c9a962',
      borderRadius: '4px',
    },
    '.input-container.is-error': {
      borderColor: '#c9a962',
    },
    ...squareHideInlineMessages(),
  };
}

async function mountSquareDepositForm(containerEl) {
  if (!containerEl) throw new Error('Card container missing');
  await loadSquareWebSdk();
  const payments = await getSquarePayments();
  if (bbmSquareCard) {
    try {
      await bbmSquareCard.destroy();
    } catch (_) {
      /* ignore */
    }
    bbmSquareCard = null;
  }

  const styleAttempts = [
    squareDepositCardStyle(),
    squareDepositCardStyleFallback(),
    squareHideInlineMessages(),
    undefined,
  ];
  let lastError = null;
  for (const style of styleAttempts) {
    try {
      bbmSquareCard = style ? await payments.card({ style }) : await payments.card();
      containerEl.style.width = '100%';
      containerEl.style.maxWidth = '100%';
      await bbmSquareCard.attach(containerEl);
      return;
    } catch (err) {
      lastError = err;
      bbmSquareCard = null;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Square card form failed to load');
}

function bookingDepositConfigured() {
  return Boolean(
    String(CONFIG.SQUARE_APPLICATION_ID || '').trim() && String(CONFIG.SQUARE_LOCATION_ID || '').trim()
  );
}

/** After booking saves, show Square card or ACH bank transfer for the 50% deposit. */
async function showBookingDepositPayment({
  status,
  bookingId,
  serviceLabel,
  customerName,
  date,
  time,
  initialPaymentMethod = 'card',
}) {
  const totalCents = parseBookingServicePriceCents(serviceLabel);
  const pct = Number(CONFIG.SQUARE_DEPOSIT_PERCENT || 50);
  if (!totalCents || !bookingId || !bookingDepositConfigured()) return false;

  trackBooking('booking_deposit_shown', { service: serviceLabel || '' });

  const depositBaseCents = Math.round((totalCents * pct) / 100);
  const depositFeeCents = cardProcessingFeeCents(depositBaseCents);
  const depositCardChargeCents = cardChargeTotalCents(depositBaseCents);
  const feeLabel = cardProcessingFeeLabel();
  let paymentMethod = initialPaymentMethod === 'ach' ? 'ach' : 'card';

  savePendingAchDeposit({
    ...(readPendingAchDeposit() || {}),
    bookingId,
    serviceLabel,
    customerName,
    date,
    time,
    paymentMethod,
    savedAt: Date.now(),
  });

  status.className = 'booking-status success';
  status.textContent = '';
  status.style.display = 'block';

  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) bookingForm.hidden = true;
  document.querySelector('.booking-intro')?.setAttribute('hidden', '');

  const msg = document.createElement('p');
  msg.className = 'booking-deposit-intro';
  msg.textContent =
    'Your look and preferred time are saved. Review the deposit and policies below, then pay to confirm your appointment.';
  status.appendChild(msg);

  const payBox = document.createElement('div');
  payBox.className = 'booking-deposit-pay';

  const payHeading = document.createElement('h3');
  payHeading.className = 'booking-deposit-heading';
  payHeading.textContent = 'Review & confirm';
  payBox.appendChild(payHeading);

  const policies = document.createElement('details');
  policies.className = 'booking-deposit-policies';
  const policiesSummary = document.createElement('summary');
  policiesSummary.textContent = 'Deposit, fees, and payment methods';
  policies.appendChild(policiesSummary);
  const policiesBody = document.createElement('div');
  policiesBody.innerHTML =
    '<ul>' +
    '<li>A <strong>50% deposit</strong> reserves your appointment. The balance is due on your appointment date.</li>' +
    '<li><strong>Apple Pay</strong>, <strong>Google Pay</strong>, and cards add a <strong>3.3% + $0.30</strong> fee on the deposit and again on the balance.</li>' +
    '<li><strong>Bank transfer (ACH)</strong> has no card fee and usually takes 2–3 business days. Cash and Zelle are accepted for the balance when agreed.</li>' +
    '<li><strong>Las Vegas travel is $50</strong> plus the service price. Outside Las Vegas, ask for a quote first. We’ll send the address after you book unless you chose travel and added a location.</li>' +
    '</ul>' +
    '<p><a href="terms.html" target="_blank" rel="noopener">Terms of Service</a> · <a href="service-agreement.html" target="_blank" rel="noopener">Service Agreement</a></p>';
  policies.appendChild(policiesBody);
  payBox.appendChild(policies);

  const methodTabs = document.createElement('div');
  methodTabs.className = 'booking-pay-method-tabs';
  methodTabs.setAttribute('role', 'tablist');
  methodTabs.setAttribute('aria-label', 'Deposit payment method');

  const cardTab = document.createElement('button');
  cardTab.type = 'button';
  cardTab.className = 'booking-pay-method-tab is-active';
  cardTab.setAttribute('role', 'tab');
  cardTab.setAttribute('aria-selected', 'true');
  cardTab.textContent = 'Card / wallet';

  const achTab = document.createElement('button');
  achTab.type = 'button';
  achTab.className = 'booking-pay-method-tab';
  achTab.setAttribute('role', 'tab');
  achTab.setAttribute('aria-selected', 'false');
  achTab.textContent = 'Bank transfer (no fee)';

  methodTabs.appendChild(cardTab);
  methodTabs.appendChild(achTab);
  payBox.appendChild(methodTabs);

  const amountLine = document.createElement('div');
  amountLine.className = 'booking-deposit-summary';
  payBox.appendChild(amountLine);

  const walletWrap = document.createElement('div');
  walletWrap.className = 'booking-wallet-wrap';
  walletWrap.hidden = true;

  const googlePayContainer = document.createElement('div');
  googlePayContainer.className = 'booking-google-pay-button';
  googlePayContainer.setAttribute('role', 'button');
  googlePayContainer.setAttribute('aria-label', 'Pay with Google Pay');
  walletWrap.appendChild(googlePayContainer);

  const applePayButton = document.createElement('button');
  applePayButton.type = 'button';
  applePayButton.className = 'booking-apple-pay-button';
  applePayButton.setAttribute('aria-label', 'Pay with Apple Pay');
  applePayButton.hidden = true;
  walletWrap.appendChild(applePayButton);

  const applePayHint = document.createElement('p');
  applePayHint.className = 'booking-wallet-apple-hint';
  applePayHint.hidden = true;
  applePayHint.textContent =
    'Apple Pay appears in Safari on iPhone or Mac when Apple Pay is set up on your device.';
  walletWrap.appendChild(applePayHint);

  const walletDivider = document.createElement('p');
  walletDivider.className = 'booking-wallet-divider';
  walletDivider.textContent = 'or pay with card';
  walletWrap.appendChild(walletDivider);

  payBox.appendChild(walletWrap);

  const cardWrap = document.createElement('div');
  cardWrap.id = 'square-card-container';
  cardWrap.className = 'square-card-container';
  payBox.appendChild(cardWrap);

  const achInfo = document.createElement('p');
  achInfo.className = 'booking-deposit-ach-info';
  achInfo.hidden = true;
  achInfo.textContent =
    'You will connect your bank securely through Square. Bank transfers typically take 2–3 business days to complete. No card processing fee applies.';
  payBox.appendChild(achInfo);

  const payErr = document.createElement('p');
  payErr.className = 'booking-deposit-error';
  payErr.hidden = true;
  payBox.appendChild(payErr);

  const payBtn = document.createElement('button');
  payBtn.type = 'button';
  payBtn.className = 'btn btn-primary booking-deposit-pay-btn';
  payBox.appendChild(payBtn);

  status.appendChild(payBox);

  let walletPayBusy = false;

  async function runWalletDeposit(wallet, method) {
    if (walletPayBusy) return;
    walletPayBusy = true;
    payErr.hidden = true;
    payBtn.disabled = true;
    trackBooking('booking_payment_attempt', { payment_method: method || 'wallet' });
    try {
      const sourceId = await tokenizeSquareWallet(wallet);
      const attemptId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const data = await submitDepositPayment({
        bookingId,
        sourceId,
        attemptId,
        paymentMethod: 'card',
      });
      clearPendingAchDeposit();
      stripAchRedirectQuery();
      appendDepositSuccess(status, payBox, data, {
        serviceLabel,
        date,
        time,
        paymentMethod: method || 'wallet',
      });
    } catch (err) {
      trackBooking('booking_payment_failed', { payment_method: method || 'wallet' });
      payErr.hidden = false;
      payErr.textContent = err instanceof Error ? err.message : 'Wallet payment failed.';
      payBtn.disabled = false;
      updateDepositSummary();
    } finally {
      walletPayBusy = false;
    }
  }

  async function ensureWalletButtonsReady() {
    if (paymentMethod !== 'card') return;
    try {
      const payments = await getSquarePayments();
      const ok = await mountSquareWalletButtons({
        payments,
        googlePayContainer,
        applePayButton,
        applePayHint,
        walletWrap,
        depositBaseCents,
        depositFeeCents,
        depositCardChargeCents,
        pct,
      });
      if (!ok) return;

      googlePayContainer.onclick = (event) => {
        if (!bbmSquareGooglePay) return;
        event.preventDefault();
        runWalletDeposit(bbmSquareGooglePay, 'google_pay');
      };

      applePayButton.onclick = (event) => {
        event.preventDefault();
        if (!bbmSquareApplePay) return;
        runWalletDeposit(bbmSquareApplePay, 'apple_pay');
      };
    } catch (err) {
      console.warn('[Blendz] Wallet buttons failed', err);
      walletWrap.hidden = true;
    }
  }

  function updateDepositSummary() {
    const isCard = paymentMethod === 'card';
    cardTab.classList.toggle('is-active', isCard);
    cardTab.setAttribute('aria-selected', isCard ? 'true' : 'false');
    achTab.classList.toggle('is-active', !isCard);
    achTab.setAttribute('aria-selected', !isCard ? 'true' : 'false');
    cardWrap.hidden = !isCard;
    if (!isCard) walletWrap.hidden = true;
    achInfo.hidden = isCard;
    if (isCard) {
      amountLine.innerHTML =
        `<div class="booking-deposit-amount">` +
        `<span class="booking-deposit-line"><span class="booking-deposit-label">Deposit (${pct}%)</span> ${formatUsd(depositBaseCents)}</span>` +
        `<span class="booking-deposit-line booking-deposit-fee"><span class="booking-deposit-label">Processing fee</span> ${formatUsd(depositFeeCents)} <span class="booking-deposit-fee-detail">(${feeLabel})</span></span>` +
        `<span class="booking-deposit-line booking-deposit-total"><span class="booking-deposit-label">Total due now</span> ${formatUsd(depositCardChargeCents)}</span>` +
        `</div>` +
        `<span class="booking-deposit-note">If you also pay your balance invoice by card, the same processing fee applies to that payment separately.</span>`;
      payBtn.textContent = `Pay ${formatUsd(depositCardChargeCents)} deposit`;
    } else {
      amountLine.innerHTML =
        `<div class="booking-deposit-amount">` +
        `<span class="booking-deposit-line"><span class="booking-deposit-label">Deposit (${pct}%)</span> ${formatUsd(depositBaseCents)}</span>` +
        `<span class="booking-deposit-line booking-deposit-total"><span class="booking-deposit-label">Total due now</span> ${formatUsd(depositBaseCents)}</span>` +
        `</div>` +
        `<span class="booking-deposit-note">Bank transfer (ACH) has no card processing fee. Your balance invoice can also be paid by bank transfer or card.</span>`;
      payBtn.textContent = `Pay ${formatUsd(depositBaseCents)} deposit by bank transfer`;
    }
  }

  let cardMountFailed = false;

  async function ensureCardFormReady() {
    if (bbmSquareCard) return true;
    payErr.hidden = true;
    const wasHidden = cardWrap.hidden;
    if (wasHidden) cardWrap.hidden = false;
    try {
      await mountSquareDepositForm(cardWrap);
      cardMountFailed = false;
      const card = bbmSquareCard;
      const maybeClearFieldAlarm = (event) => {
        payErr.hidden = true;
        const detail = event?.detail || event;
        const field = detail?.field;
        const state = detail?.currentState;
        if (!field || !state || typeof card?.setError !== 'function') return;
        const filledOk =
          state.isCompletelyValid === true ||
          (state.isEmpty === false && state.isPotentiallyValid !== false);
        if (!filledOk) return;
        Promise.resolve(card.setError(field, '')).catch(() => {});
      };
      card?.addEventListener('errorClassAdded', maybeClearFieldAlarm);
      card?.addEventListener('errorClassRemoved', maybeClearFieldAlarm);
      card?.addEventListener('focusClassAdded', () => {
        payErr.hidden = true;
      });
      card?.addEventListener('focusClassRemoved', maybeClearFieldAlarm);
      if (typeof card?.recalculateSize === 'function') {
        card.recalculateSize();
      }
      return true;
    } catch (err) {
      cardMountFailed = true;
      payErr.hidden = false;
      payErr.textContent =
        'Card payment could not load. Try again, use bank transfer, or email BlendzByMora@gmail.com.';
      console.warn('[Blendz] Square card mount failed', err);
      return false;
    } finally {
      if (wasHidden && paymentMethod !== 'card') cardWrap.hidden = true;
    }
  }

  updateDepositSummary();

  cardTab.addEventListener('click', async () => {
    if (paymentMethod === 'card') return;
    paymentMethod = 'card';
    payErr.hidden = true;
    savePendingAchDeposit({
      ...(readPendingAchDeposit() || {}),
      bookingId,
      serviceLabel,
      customerName,
      date,
      time,
      paymentMethod: 'card',
      savedAt: Date.now(),
    });
    updateDepositSummary();
    await ensureCardFormReady();
    await ensureWalletButtonsReady();
  });

  achTab.addEventListener('click', async () => {
    if (paymentMethod === 'ach') return;
    paymentMethod = 'ach';
    payErr.hidden = true;
    savePendingAchDeposit({
      ...(readPendingAchDeposit() || {}),
      bookingId,
      serviceLabel,
      customerName,
      date,
      time,
      paymentMethod: 'ach',
      savedAt: Date.now(),
    });
    await destroySquareWallets();
    walletWrap.hidden = true;
    updateDepositSummary();
  });

  if (paymentMethod === 'card') {
    await ensureCardFormReady();
    if (cardMountFailed) {
      paymentMethod = 'ach';
      updateDepositSummary();
    } else {
      await ensureWalletButtonsReady();
    }
  }

  status.scrollIntoView({ behavior: 'smooth', block: 'start' });

  payBtn.addEventListener('click', async () => {
    payErr.hidden = true;
    payBtn.disabled = true;
    payBtn.textContent = 'Processing…';
    trackBooking('booking_payment_attempt', { payment_method: paymentMethod });
    const attemptId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      let sourceId;
      if (paymentMethod === 'ach') {
        const accountHolderName = String(customerName || '').trim();
        if (!accountHolderName) {
          throw new Error('Enter your name on the booking form before paying by bank transfer.');
        }
        savePendingAchDeposit({
          bookingId,
          serviceLabel,
          customerName: accountHolderName,
          date,
          time,
          paymentMethod: 'ach',
          transactionId: attemptId,
        });
        const ach = await ensureSquareAch(attemptId);
        sourceId = await tokenizeAchPayment(ach, {
          accountHolderName,
          amountCents: depositBaseCents,
        });
      } else {
        const cardReady = await ensureCardFormReady();
        if (!cardReady || !bbmSquareCard) {
          throw new Error('Card payment is unavailable right now. Try bank transfer or contact us.');
        }
        const tokenResult = await bbmSquareCard.tokenize();
        if (tokenResult.status !== 'OK') {
          const detail =
            tokenResult.errors?.[0]?.message || 'Could not read card. Check the details and try again.';
          throw new Error(detail);
        }
        sourceId = tokenResult.token;
      }

      const data = await submitDepositPayment({
        bookingId,
        sourceId,
        attemptId,
        paymentMethod,
      });
      clearPendingAchDeposit();
      stripAchRedirectQuery();
      appendDepositSuccess(status, payBox, data, {
        serviceLabel,
        date,
        time,
        paymentMethod,
      });
    } catch (err) {
      trackBooking('booking_payment_failed', { payment_method: paymentMethod });
      payErr.hidden = false;
      payErr.textContent = err instanceof Error ? err.message : 'Payment failed.';
      payBtn.disabled = false;
      updateDepositSummary();
    }
  });

  return true;
}

/** Restore the deposit step after refresh, or after Square bank-login redirect. */
async function maybeResumeAchDepositPayment() {
  if (!shouldResumeDepositCheckout()) return;
  const params = new URLSearchParams(window.location.search);
  const transactionId = params.get('transactionId');
  const pending = readPendingAchDeposit();
  if (!pending?.bookingId) return;
  if (transactionId && pending.transactionId && pending.transactionId !== transactionId) return;
  if (document.querySelector('.booking-deposit-pay')) return;

  const restoreForm = () => {
    const form = document.getElementById('booking-form');
    if (form) form.hidden = false;
    document.querySelector('.booking-intro')?.removeAttribute('hidden');
  };

  const savedAt = Number(pending.savedAt) || 0;
  if (savedAt && Date.now() - savedAt > 24 * 60 * 60 * 1000) {
    clearPendingAchDeposit();
    restoreForm();
    return;
  }

  const status = document.getElementById('booking-status');
  if (!status || !bookingDepositConfigured()) {
    restoreForm();
    return;
  }

  const fromAchRedirect = Boolean(transactionId);
  if (fromAchRedirect) stripAchRedirectQuery();

  const method = fromAchRedirect || pending.paymentMethod === 'ach' ? 'ach' : 'card';
  try {
    const shown = await showBookingDepositPayment({
      status,
      bookingId: pending.bookingId,
      serviceLabel: pending.serviceLabel || '',
      customerName: pending.customerName || '',
      date: pending.date || '',
      time: pending.time || '',
      initialPaymentMethod: method,
    });
    if (!shown) restoreForm();
  } catch (err) {
    restoreForm();
    throw err;
  }

  if (fromAchRedirect) {
    const resumeMsg = document.createElement('p');
    resumeMsg.className = 'booking-deposit-resume-note';
    resumeMsg.textContent =
      'Welcome back — finish your bank transfer by clicking the pay button below.';
    status.insertBefore(resumeMsg, status.querySelector('.booking-deposit-pay'));
  }
}

/** Reoon email verification via Netlify (optional); skipped if REOON_API_KEY unset. */
async function verifyEmailDeliverable(email) {
  try {
    const res = await fetch('/.netlify/functions/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.skipped === true) {
      return { ok: true };
    }
    if (data.ok === true) {
      return { ok: true };
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return { ok: false, message: data.message.trim() };
    }
    return {
      ok: false,
      message:
        'Could not confirm that email can receive messages. Check the address and try again.',
    };
  } catch (err) {
    console.warn('[Blendz] verify-email:', err);
    return {
      ok: false,
      message: 'Could not verify email. Please try again.',
    };
  }
}

/** Twilio Lookup (server-side): real / routable number — no SMS code. */
async function verifyPhoneWithTwilioLookup(phoneFormatted) {
  const digits = normalizeUsPhoneDigits(phoneFormatted);
  if (!digits) {
    return { ok: false, message: 'Enter a valid U.S. phone number.' };
  }
  const e164 = `+1${digits}`;
  try {
    const res = await fetch('/.netlify/functions/lookup-phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ phone: e164 }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.ok === true) {
      return { ok: true };
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return { ok: false, message: data.message.trim() };
    }
    return {
      ok: false,
      message: 'Could not verify phone. Please try again.',
    };
  } catch (err) {
    console.warn('[Blendz] lookup-phone:', err);
    return {
      ok: false,
      message: 'Could not verify phone. Please use the live booking page or try again.',
    };
  }
}

function initBookingForm() {
  const form = document.getElementById('booking-form');
  const status = document.getElementById('booking-status');
  if (!form || !status) return;

  trackBooking('booking_view');

  const serviceEl = document.getElementById('service');
  const dateEl = document.getElementById('date');
  const timeEl = document.getElementById('time');
  if (serviceEl?.value) {
    trackBooking('booking_service_selected', { service: serviceEl.value });
  }
  serviceEl?.addEventListener('change', () => {
    if (serviceEl.value) trackBooking('booking_service_selected', { service: serviceEl.value });
  });
  function maybeTrackDatetime() {
    if ((dateEl?.value || '').trim() && (timeEl?.value || '').trim()) {
      trackBooking('booking_datetime_selected', { service: serviceEl?.value || '' });
    }
  }
  dateEl?.addEventListener('change', maybeTrackDatetime);
  timeEl?.addEventListener('change', maybeTrackDatetime);

  const emailConfirm = document.getElementById('email-confirm');
  if (emailConfirm?.hasAttribute('readonly')) {
    emailConfirm.addEventListener(
      'focusin',
      () => {
        emailConfirm.removeAttribute('readonly');
      },
      { once: true },
    );
  }

  let bookingCaptchaExpected = '';

  function refreshBookingCaptcha() {
    bookingCaptchaExpected = randomBookingCaptchaString(5);
    const canvas = document.getElementById('booking-captcha-canvas');
    drawBookingCaptchaCanvas(canvas, bookingCaptchaExpected);
    const input = document.getElementById('booking-captcha-input');
    if (input) input.value = '';
  }

  document.getElementById('booking-captcha-refresh')?.addEventListener('click', (ev) => {
    ev.preventDefault();
    refreshBookingCaptcha();
  });

  if (document.getElementById('booking-captcha-canvas')) {
    refreshBookingCaptcha();
  }

  // On mobile: scroll to first invalid field and highlight when validation fails
  let firstInvalidHandled = false;
  form.addEventListener('invalid', (e) => {
    if (!firstInvalidHandled) {
      firstInvalidHandled = true;
      const formRow = e.target.closest('.form-row');
      setTimeout(() => {
        e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (formRow) {
          formRow.classList.add('highlight-service');
          setTimeout(() => formRow.classList.remove('highlight-service'), 2000);
        }
      }, 100);
    }
  }, true);
  form.querySelector('button[type="submit"]')?.addEventListener('click', () => {
    firstInvalidHandled = false;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const contact = validateBookingContactFields({
      name: form.name.value,
      email: form.email.value,
      emailConfirm: document.getElementById('email-confirm')?.value ?? form.email.value,
      phone: form.phone.value,
    });
    if (!contact.ok) {
      trackBooking('booking_drop', { step: 'contact' });
      status.className = 'booking-status error';
      status.textContent = contact.message;
      status.style.display = 'block';
      return;
    }

    const hp = (form.querySelector('[name="bbm_hp"]')?.value || '').trim();
    if (hp) {
      status.className = 'booking-status error';
      status.textContent = 'Unable to send this request. Please try again.';
      status.style.display = 'block';
      return;
    }

    if (document.getElementById('booking-captcha-input')) {
      const typed = (document.getElementById('booking-captcha-input').value || '')
        .trim()
        .toUpperCase()
        .replace(/\s/g, '');
      if (!typed || typed !== bookingCaptchaExpected) {
        trackBooking('booking_drop', { step: 'captcha' });
        status.className = 'booking-status error';
        status.textContent =
          'The letters didn’t match the image. Try again or tap “New code”.';
        status.style.display = 'block';
        refreshBookingCaptcha();
        return;
      }
    }

    if (document.getElementById('service-agreement')?.checked !== true) {
      trackBooking('booking_drop', { step: 'agreement' });
      status.className = 'booking-status error';
      status.textContent =
        'Please read and agree to the Service Agreement before submitting your request.';
      status.style.display = 'block';
      document.getElementById('booking-contract-consent')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    status.className = 'booking-status loading';
    status.textContent = 'Verifying email…';
    status.style.display = 'block';

    const emailCheck = await verifyEmailDeliverable(contact.email);
    if (!emailCheck.ok) {
      trackBooking('booking_drop', { step: 'email' });
      status.className = 'booking-status error';
      status.textContent = emailCheck.message;
      status.style.display = 'block';
      return;
    }

    status.textContent = 'Verifying phone number…';

    const lookupResult = await verifyPhoneWithTwilioLookup(contact.phoneFormatted);
    if (!lookupResult.ok) {
      trackBooking('booking_drop', { step: 'phone' });
      status.className = 'booking-status error';
      status.textContent = lookupResult.message;
      status.style.display = 'block';
      return;
    }

    let notes = (form.notes.value || '').trim();
    if (form.travel?.value !== 'Yes') {
      notes = stripAllBookingTravelPrefixes(notes);
    }

    const payload = {
      service: form.service.value,
      date: form.date.value,
      time: form.time.value,
      name: contact.nameDisplay,
      email: contact.email,
      phone: contact.phoneFormatted,
      travel: form.travel?.value || 'No',
      notes,
      sms_consent: document.getElementById('sms-consent')?.checked === true,
      service_agreement_accepted: true,
      service_agreement_version: CONFIG.SERVICE_AGREEMENT_VERSION || '2026-07',
    };

    const normDate = normalizeDateStr(payload.date);
    if (
      !normDate ||
      !dayHasAnyBookableSlot(normDate) ||
      !payload.time ||
      !slotHasOneHourLead(normDate, payload.time)
    ) {
      status.className = 'booking-status error';
      trackBooking('booking_drop', { step: 'slot' });
      status.textContent =
        'That date or time is no longer available. Please pick another slot (1 hour notice; last booking 4pm).';
      status.style.display = 'block';
      if (flatpickrInstance) {
        try {
          flatpickrInstance.redraw();
        } catch (_) {}
      }
      updateTimeSlots(normDate || '');
      return;
    }

    status.className = 'booking-status loading';
    status.textContent = 'Submitting...';
    status.style.display = 'block';
    trackBooking('booking_checkout_started', { service: payload.service || '' });

    const hasSupabase = CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY;
    const hasFormspree = CONFIG.FORMSPREE_BOOKING_ID;

    if (!hasSupabase && !hasFormspree) {
      status.className = 'booking-status error';
      status.textContent = 'Booking is not yet configured. Please email BlendzByMora@gmail.com to book.';
      status.style.display = 'block';
      return;
    }

    try {
      const clientIp = await fetchClientIpForBooking();
      const bookingPayload = {
        ...payload,
        ...(clientIp ? { client_ip: clientIp } : {}),
      };

      let bookingId = '';

      // 1. Save to Supabase (prevents double booking)
      if (hasSupabase) {
        const supabaseClient = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
        const { data: insertedId, error } = await supabaseClient.rpc('insert_booking_from_client', {
          p_service: bookingPayload.service,
          p_date: bookingPayload.date,
          p_time: bookingPayload.time,
          p_name: bookingPayload.name,
          p_email: bookingPayload.email,
          p_phone: bookingPayload.phone,
          p_travel: bookingPayload.travel,
          p_notes: bookingPayload.notes || null,
          p_sms_consent: bookingPayload.sms_consent === true,
          p_client_ip: bookingPayload.client_ip || null,
          p_pending_deposit: bookingDepositConfigured(),
        });
        if (error) {
          const em = String(error.message || '');
          if (em.includes('BLOCKED_IP')) {
            status.className = 'booking-status error';
            status.textContent =
              'This request could not be submitted. Please email BlendzByMora@gmail.com to book.';
            status.style.display = 'block';
            return;
          }
          if (em.includes('RATE_LIMIT')) {
            status.className = 'booking-status error';
            status.textContent =
              'Too many booking requests from this network or number. Please wait 24 hours or email BlendzByMora@gmail.com.';
            status.style.display = 'block';
            return;
          }
          throw error;
        }
        bookingId = insertedId != null ? String(insertedId).trim() : '';
      }

      if (bookingId && bookingDepositConfigured()) {
        savePendingAchDeposit({
          bookingId,
          serviceLabel: bookingPayload.service,
          customerName: bookingPayload.name,
          date: bookingPayload.date,
          time: bookingPayload.time,
          paymentMethod: 'card',
          savedAt: Date.now(),
        });
      }

      const deferConfirmations = Boolean(bookingId && bookingDepositConfigured());

      if (bookingId && !deferConfirmations) {
          fetch('/.netlify/functions/booking-sms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ bookingId }),
          })
            .then(async (r) => {
              if (!r.ok) {
                const txt = await r.text().catch(() => '');
                console.warn('[Blendz] SMS confirmation failed:', r.status, txt);
              }
            })
            .catch((err) => console.warn('[Blendz] SMS request error:', err));
      } else if (!bookingId && hasSupabase) {
          console.warn(
            '[Blendz] No booking id after insert_booking_from_client — SMS skipped. Run sql/rls_secure_anon_access.sql and confirm the RPC exists.'
          );
      }

      // 2. Send to Formspree (email to you + CC copy to customer — deferred until deposit when Square is configured)
      if (hasFormspree && !deferConfirmations) {
        const formData = new FormData();
        const firstName = (bookingPayload.name || '').trim().split(/\s+/)[0] || 'there';
        const agreementUrl =
          CONFIG.SERVICE_AGREEMENT_URL || 'https://blendzbymora.com/service-agreement.html';
        const agreementVersion = CONFIG.SERVICE_AGREEMENT_VERSION || '2026-07';
        const confirmationCopy =
          `Hello ${firstName},\n\n` +
          'Thank you for submitting an appointment request with Blendz By Mora. Below is a copy of the services you requested for your records.\n\n' +
          `You agreed to our Service Agreement (version ${agreementVersion}). Keep this link for your records:\n${agreementUrl}\n\n` +
          'To secure your appointment, a 50% deposit is due upon booking. After you submit, you can pay by card or bank transfer (ACH) on the booking page; bank transfer has no card processing fee. The remaining balance will be invoiced for your service date.\n\n' +
          'Our team will review your request and follow up shortly to confirm your appointment by email or phone.\n\n' +
          'Kind regards,\nBlendz By Mora';
        // Shown first in Formspree emails (you + customer CC) — reads as a professional cover note above the fields
        formData.append('Appointment confirmation', confirmationCopy);
        const omitFromFormspreeEmail = new Set(['sms_consent', 'client_ip']);
        Object.entries(bookingPayload).forEach(([k, v]) => {
          if (omitFromFormspreeEmail.has(k)) return;
          formData.append(k, v === true || v === false ? String(v) : (v ?? ''));
        });
        formData.append('Service Agreement URL', agreementUrl);
        formData.append(
          '_subject',
          `Blendz By Mora — appointment request received (${bookingPayload.date} · ${bookingPayload.time})`
        );
        if (bookingPayload.email && bookingPayload.email.trim()) {
          formData.append('_cc', bookingPayload.email.trim());
        }
        const res = await fetch(`https://formspree.io/f/${CONFIG.FORMSPREE_BOOKING_ID}`, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Formspree failed');
      }

      let depositShown = false;
      if (bookingId && bookingDepositConfigured()) {
        depositShown = await showBookingDepositPayment({
          status,
          bookingId,
          serviceLabel: bookingPayload.service,
          customerName: bookingPayload.name,
          date: bookingPayload.date,
          time: bookingPayload.time,
        });
      }

      if (!depositShown) {
        status.className = 'booking-status success';
        const smsOptIn = bookingPayload.sms_consent === true;
        let successMsg;
        if (smsOptIn) {
          successMsg =
            'Thank you — your details are saved. A copy with your Service Agreement link has been sent to your email and by text. We’ll follow up shortly if online deposit isn’t available. About 72 hours before your appointment, you may get a reminder text; reply YES to confirm your visit.';
        } else if (hasFormspree) {
          successMsg =
            'Thank you — your details are saved. A copy with your Service Agreement link has been sent to your email. We’ll follow up shortly to complete your deposit and confirm the appointment.';
        } else {
          successMsg =
            'Thank you — your details are saved. We’ll follow up by email or phone to complete your deposit and confirm the appointment.';
        }
        status.textContent = successMsg;
      }
      form.reset();
      if (flatpickrInstance) flatpickrInstance.clear();
      if (document.getElementById('booking-captcha-canvas')) {
        refreshBookingCaptcha();
      }
    } catch (err) {
      trackBooking('booking_drop', { step: 'save' });
      status.className = 'booking-status error';
      status.textContent = 'Something went wrong. Please email BlendzByMora@gmail.com to book.';
      console.error(err);
    }
  });
}

const MAX_REVIEW_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_REVIEW_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

async function uploadReviewPhotoToStorage(client, file) {
  if (file.size > MAX_REVIEW_PHOTO_BYTES) {
    throw new Error('Photo must be 5 MB or smaller.');
  }
  if (!ALLOWED_REVIEW_PHOTO_TYPES.includes(file.type)) {
    throw new Error('Please use a JPG, PNG, or WebP image.');
  }
  const rawExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt || 'jpg';
  const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `reviews/${id}.${ext}`;
  const { error } = await client.storage.from('review-images').upload(path, file, {
    contentType: file.type,
    cacheControl: '86400',
    upsert: false,
  });
  if (error) throw error;
  const { data } = client.storage.from('review-images').getPublicUrl(path);
  return data?.publicUrl || null;
}

function safeReviewImageUrl(url) {
  const s = String(url || '').trim();
  if (!s.startsWith('https://') && !s.startsWith('http://')) return '';
  return s;
}

// Review form
function initReviewForm() {
  const form = document.getElementById('review-form');
  if (!form) return;

  const photoInput = form.querySelector('#review-photo');
  const fileNameEl = document.getElementById('review-file-name');
  if (photoInput && fileNameEl) {
    photoInput.addEventListener('change', () => {
      const f = photoInput.files?.[0];
      fileNameEl.textContent = f ? f.name : '';
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const hasSupabase = CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY;
    const hasFormspree = CONFIG.FORMSPREE_REVIEW_ID;

    if (!hasSupabase && !hasFormspree) {
      alert('Reviews are not yet configured. You can leave a review on Yelp or Google!');
      return;
    }

    try {
      const payload = {
        name: form.querySelector('#review-name').value,
        service: form.querySelector('#review-service').value,
        rating: form.querySelector('#review-rating').value,
        review: form.querySelector('#review-text').value,
      };

      let imageUrl = null;
      if (hasSupabase) {
        const client = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
        if (photoInput?.files?.[0]) {
          try {
            imageUrl = await uploadReviewPhotoToStorage(client, photoInput.files[0]);
          } catch (upErr) {
            console.warn(upErr);
            const raw =
              upErr?.message ||
              upErr?.error ||
              (typeof upErr === 'string' ? upErr : '') ||
              'Could not upload photo.';
            const bucketHint =
              /bucket/i.test(raw) || /not found/i.test(raw)
                ? '\n\nCreate the bucket: Supabase → Storage → New bucket → name exactly review-images → enable Public. Then in SQL Editor, run the two policies for review-images from SETUP_SUPABASE.md (anon INSERT + SELECT on storage.objects).'
                : '';
            const saveWithoutPhoto = window.confirm(
              `${raw}${bucketHint}\n\nOK = save your review without a photo.\nCancel = stay here and fix Storage, then try again.`
            );
            if (!saveWithoutPhoto) return;
          }
        }
        if (imageUrl) payload.image_url = imageUrl;
        const { error } = await client.from('reviews').insert([payload]);
        if (error) throw error;
      }

      if (hasFormspree) {
        const formData = new FormData();
        Object.entries(payload).forEach(([k, v]) => {
          if (v != null && v !== '') formData.append(k, v);
        });
        if (photoInput?.files?.[0]) {
          formData.append('photo', photoInput.files[0]);
        }
        await fetch(`https://formspree.io/f/${CONFIG.FORMSPREE_REVIEW_ID}`, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
      }

      alert('Thank you for your review!');
      form.reset();
      if (fileNameEl) fileNameEl.textContent = '';
      loadReviews();
    } catch (err) {
      alert('Could not submit. You can also leave a review on Yelp or Google!');
    }
  });
}

// Reviews carousel state
let reviewsData = [];
let currentReviewIndex = 0;
let reviewsAutoTimer = null;
/** Auto-advance interval (ms) */
const REVIEWS_AUTO_MS = 5000;

function reviewsReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
}

function clearReviewsAutoAdvance() {
  if (reviewsAutoTimer) {
    clearTimeout(reviewsAutoTimer);
    reviewsAutoTimer = null;
  }
}

function scheduleReviewsAutoAdvance() {
  clearReviewsAutoAdvance();
  if (reviewsData.length <= 1 || reviewsReducedMotion()) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const carousel = document.querySelector('.reviews-carousel');
  if (carousel?.dataset.userHover === '1') return;

  reviewsAutoTimer = setTimeout(() => {
    reviewsAutoTimer = null;
    currentReviewIndex = (currentReviewIndex + 1) % reviewsData.length;
    renderReviewCarousel();
    renderReviewDots();
    scheduleReviewsAutoAdvance();
  }, REVIEWS_AUTO_MS);
}

function restartReviewsAutoAdvance() {
  scheduleReviewsAutoAdvance();
}

function attachReviewsCarouselPauseHooks() {
  const carousel = document.querySelector('.reviews-carousel');
  if (!carousel || carousel.dataset.pauseHooks === '1') return;
  carousel.dataset.pauseHooks = '1';
  carousel.addEventListener('mouseenter', () => {
    carousel.dataset.userHover = '1';
    clearReviewsAutoAdvance();
  });
  carousel.addEventListener('mouseleave', () => {
    delete carousel.dataset.userHover;
    scheduleReviewsAutoAdvance();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearReviewsAutoAdvance();
    else if (carousel.dataset.userHover !== '1') scheduleReviewsAutoAdvance();
  });
}

// Load and display reviews
async function loadReviews() {
  const list = document.getElementById('reviews-list');
  const dotsContainer = document.getElementById('reviews-dots');
  if (!list) return;

  try {
    if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY) {
      try {
        const client = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
        const { data, error: revErr } = await client.rpc('list_reviews_public', { p_limit: 50 });
        if (revErr) console.warn('list_reviews_public RPC failed (run sql/rls_secure_anon_access.sql):', revErr);
        if (data && data.length) {
          reviewsData = data;
          currentReviewIndex = 0;
          renderReviewCarousel();
          initReviewCarousel();
          renderReviewDots();
          attachReviewsCarouselPauseHooks();
          restartReviewsAutoAdvance();
          return;
        }
      } catch (err) {
        console.warn('Reviews not loaded:', err);
      }
    }

    reviewsData = [];
    clearReviewsAutoAdvance();
    list.innerHTML = '<p class="review-item-text" style="text-align:center;color:var(--color-text-muted);padding:2rem">No reviews yet. Be the first to <a href="reviews.html" style="color:var(--color-accent)">leave a review</a>!</p>';
    if (dotsContainer) dotsContainer.innerHTML = '';
  } finally {
    // Cross-page links (e.g. faq → index#contact) scroll before reviews render; re-align once carousel/placeholder DOM exists
    alignScrollToHashTarget('auto');
  }
}

function renderReviewCarousel() {
  const list = document.getElementById('reviews-list');
  const dotsContainer = document.getElementById('reviews-dots');
  if (!list || !reviewsData.length) return;

  const r = reviewsData[currentReviewIndex];
  const imgSrc = safeReviewImageUrl(r.image_url);
  const photoBlock = imgSrc
    ? `<div class="review-item-image"><img class="review-item-img" src="${escapeAttr(imgSrc)}" alt="" loading="lazy" decoding="async"></div>`
    : '';

  const serviceDisplay = formatReviewServiceLabel(r.service);
  const serviceLine = serviceDisplay
    ? `<div class="review-item-service">${escapeHtml(serviceDisplay)}</div>`
    : '';

  list.innerHTML = `
    <div class="review-item review-item-allure${imgSrc ? ' review-item-allure--has-photo' : ''}">
      ${photoBlock}
      <div class="review-item-name">${escapeHtml(r.name)}</div>
      ${serviceLine}
      <div class="review-item-rating">${'★'.repeat(Number(r.rating))}${'☆'.repeat(5 - Number(r.rating))}</div>
      <p class="review-item-text">${escapeHtml(r.review)}</p>
    </div>
  `;

  if (reviewsData.length > 1 && dotsContainer) renderReviewDots();
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');
  if (prevBtn) {
    prevBtn.disabled = false;
    prevBtn.style.opacity = '1';
  }
  if (nextBtn) {
    nextBtn.disabled = false;
    nextBtn.style.opacity = '1';
  }
}

function renderReviewDots() {
  const dotsContainer = document.getElementById('reviews-dots');
  if (!dotsContainer || reviewsData.length <= 1) return;
  dotsContainer.innerHTML = reviewsData.map((_, i) =>
    `<button type="button" class="review-dot ${i === currentReviewIndex ? 'active' : ''}" data-index="${i}" aria-label="Go to review ${i + 1}"></button>`
  ).join('');
  dotsContainer.querySelectorAll('.review-dot').forEach((btn) => {
    btn.onclick = () => {
      currentReviewIndex = parseInt(btn.dataset.index, 10);
      renderReviewCarousel();
      renderReviewDots();
      restartReviewsAutoAdvance();
    };
  });
}

function initReviewCarousel() {
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');

  if (reviewsData.length <= 1) {
    clearReviewsAutoAdvance();
    if (prevBtn) prevBtn.style.visibility = 'hidden';
    if (nextBtn) nextBtn.style.visibility = 'hidden';
    return;
  }
  if (prevBtn) prevBtn.style.visibility = 'visible';
  if (nextBtn) nextBtn.style.visibility = 'visible';

  const len = reviewsData.length;
  const go = () => {
    renderReviewCarousel();
    renderReviewDots();
    restartReviewsAutoAdvance();
  };

  if (prevBtn)
    prevBtn.onclick = () => {
      currentReviewIndex = (currentReviewIndex - 1 + len) % len;
      go();
    };
  if (nextBtn)
    nextBtn.onclick = () => {
      currentReviewIndex = (currentReviewIndex + 1) % len;
      go();
    };
  restartReviewsAutoAdvance();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;');
}

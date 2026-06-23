const WEDDING_DATE = new Date("2026-09-12T10:40:00+09:00");

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

class SoftWeddingMusic {
  constructor() {
    this.trackSrc = "assets/bgm.mp3";
    this.track = null;
    this.mode = null;
    this.context = null;
    this.master = null;
    this.timer = null;
    this.playing = false;
    this.step = 0;
    this.progression = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 261.63, 349.23, 440.0],
      [196.0, 293.66, 392.0, 493.88],
    ];
  }

  async start() {
    if (this.playing) return;
    if (!this.track) {
      this.track = new Audio(this.trackSrc);
      this.track.loop = true;
      this.track.preload = "metadata";
      this.track.volume = 0.42;
    }
    try {
      await this.track.play();
      this.mode = "track";
      this.playing = true;
      this.syncButton();
      return;
    } catch {
      this.track = null;
      showToast("음원 파일을 찾지 못해 기본 음악으로 재생합니다.");
    }
    await this.startGenerated();
  }

  async startGenerated() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      showToast("이 브라우저에서는 배경음악을 재생할 수 없어요.");
      return;
    }
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      const filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1850;
      this.master.gain.value = 0.0001;
      this.master.connect(filter).connect(this.context.destination);
    }
    await this.context.resume();
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.12, this.context.currentTime + 1.8);
    this.mode = "generated";
    this.playing = true;
    this.step = 0;
    this.playChord();
    this.timer = window.setInterval(() => this.playChord(), 3600);
    this.syncButton();
  }

  playChord() {
    if (!this.context || !this.playing) return;
    const chord = this.progression[this.step % this.progression.length];
    const now = this.context.currentTime + 0.06;
    chord.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const overtone = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      overtone.type = "triangle";
      oscillator.frequency.value = frequency;
      overtone.frequency.value = frequency * 2;
      const start = now + index * 0.23;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(index === 0 ? 0.13 : 0.075, start + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 3.1);
      oscillator.connect(gain);
      overtone.connect(gain);
      gain.connect(this.master);
      oscillator.start(start);
      overtone.start(start);
      oscillator.stop(start + 3.2);
      overtone.stop(start + 3.2);
    });
    this.step += 1;
  }

  async stop() {
    if (!this.playing) return;
    if (this.mode === "track" && this.track) {
      this.track.pause();
      this.playing = false;
      this.syncButton();
      return;
    }
    if (!this.context) return;
    this.playing = false;
    clearInterval(this.timer);
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.5);
    setTimeout(() => this.context?.suspend(), 600);
    this.syncButton();
  }

  toggle() { return this.playing ? this.stop() : this.start(); }

  syncButton() {
    const button = $("#musicToggle");
    button.setAttribute("aria-pressed", String(this.playing));
    button.setAttribute("aria-label", this.playing ? "배경음악 끄기" : "배경음악 켜기");
    button.title = this.mode === "track" ? "Brian Crain - Butterfly Waltz" : "배경음악";
  }
}

const music = new SoftWeddingMusic();

function closeWelcome(withMusic) {
  $("#welcome").classList.add("is-hidden");
  document.body.style.overflow = "";
  sessionStorage.setItem("wedding-invitation-opened", "yes");
  if (withMusic) music.start();
}

function setupWelcome() {
  document.body.style.overflow = "hidden";
  if (sessionStorage.getItem("wedding-invitation-opened")) {
    $("#welcome").classList.add("is-hidden");
    document.body.style.overflow = "";
  }
  $("#openWithMusic").addEventListener("click", () => closeWelcome(true));
  $("#openQuietly").addEventListener("click", () => closeWelcome(false));
  $("#musicToggle").addEventListener("click", () => music.toggle());
}

function setupScrollEffects() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.13, rootMargin: "0px 0px -5%" }
  );
  $$(".reveal").forEach((el) => observer.observe(el));

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const shift = Math.min(window.scrollY * 0.12, 72);
      $("#heroArt").style.setProperty("--hero-shift", `${shift}px`);
      ticking = false;
    });
  }, { passive: true });
}

function createPetals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const container = $("#petals");
  for (let i = 0; i < 10; i += 1) {
    const petal = document.createElement("i");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--start-x", `${Math.random() * 20 - 10}px`);
    petal.style.setProperty("--end-x", `${Math.random() * 110 - 55}px`);
    petal.style.setProperty("--duration", `${10 + Math.random() * 10}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 18}s`);
    petal.style.opacity = `${0.2 + Math.random() * 0.35}`;
    petal.style.transform = `scale(${0.55 + Math.random() * 0.8})`;
    container.appendChild(petal);
  }
}

function updateCountdown() {
  const distance = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const values = {
    days: Math.floor(distance / 86400000),
    hours: Math.floor((distance / 3600000) % 24),
    minutes: Math.floor((distance / 60000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
  Object.entries(values).forEach(([id, value]) => {
    $(`#${id}`).textContent = String(value).padStart(2, "0");
  });
  $("#daysCopy").textContent = values.days > 0 ? `${values.days}일 앞으로` : "오늘로";
}

function addToCalendar() {
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HyunjinMira//Wedding//KO",
    "BEGIN:VEVENT", "UID:hyunjin-mira-wedding-20260912@invitation",
    "DTSTAMP:20260622T120000Z", "DTSTART:20260912T014000Z", "DTEND:20260912T034000Z",
    "SUMMARY:박현진 ♥ 이미라 결혼식", "LOCATION:월드컵컨벤션 임페리얼볼룸 홀\\, 서울 마포구 월드컵로 240 2층",
    "DESCRIPTION:현진과 미라의 결혼식에 초대합니다.", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  link.download = "박현진-이미라-결혼식.ics";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("캘린더 파일을 만들었어요.");
}

function openModal() {
  const modal = $("#rsvpModal");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => $("input", modal).focus(), 80);
}

function closeModal() {
  $("#rsvpModal").hidden = true;
  document.body.style.overflow = "";
}

function getLocal(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { return []; }
}

function setLocal(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

const firebaseConfig = window.WEDDING_FIREBASE_CONFIG;
const firebaseEnabled = Boolean(firebaseConfig?.projectId && firebaseConfig?.apiKey);

function firestoreValue(value) {
  if (typeof value === "number") return { integerValue: String(value) };
  return { stringValue: String(value ?? "") };
}

function fromFirestoreValue(value = {}) {
  return value.stringValue ?? value.timestampValue ?? value.integerValue ?? "";
}

async function saveEntry(collection, entry) {
  if (!firebaseEnabled) {
    const entries = getLocal(`wedding-${collection}`);
    entries.push(entry);
    setLocal(`wedding-${collection}`, entries);
    return "local";
  }

  const fields = Object.fromEntries(Object.entries(entry).map(([key, value]) => [key, firestoreValue(value)]));
  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/(default)/documents/${collection}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) throw new Error(`Firestore save failed: ${response.status}`);
  return "firebase";
}

async function loadEntries(collection) {
  if (!firebaseEnabled) return getLocal(`wedding-${collection}`);
  const params = new URLSearchParams({ pageSize: "30", orderBy: "createdAt desc", key: firebaseConfig.apiKey });
  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/(default)/documents/${collection}?${params}`;
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`Firestore load failed: ${response.status}`);
  const payload = await response.json();
  return (payload.documents || []).map((document) => Object.fromEntries(
    Object.entries(document.fields || {}).map(([key, value]) => [key, fromFirestoreValue(value)])
  ));
}

function setupStorageMode() {
  $("#storageNote").textContent = firebaseEnabled
    ? "남겨주신 글은 두 사람의 온라인 방명록에 저장됩니다."
    : "이 시안에서는 작성한 기기에 안전하게 저장됩니다.";
}

function setupRsvp() {
  $("#openRsvp").addEventListener("click", openModal);
  $$('[data-close-modal]').forEach((el) => el.addEventListener("click", closeModal));
  $("#rsvpForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    const form = new FormData(event.currentTarget);
    const entry = Object.fromEntries(form.entries());
    entry.createdAt = new Date().toISOString();
    try {
      await saveEntry("rsvps", entry);
      event.currentTarget.reset();
      closeModal();
      showToast("참석 의사가 정성껏 전달되었습니다.");
    } catch (error) {
      console.error(error);
      showToast("전달하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      submit.disabled = false;
    }
  });
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

async function renderGuestbook() {
  const list = $("#guestbookList");
  let entries;
  try {
    entries = await loadEntries("guestbook");
    if (!firebaseEnabled) entries = entries.slice().reverse();
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="guestbook-empty">방명록을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.</p>';
    return;
  }
  if (!entries.length) {
    list.innerHTML = '<p class="guestbook-empty">첫 번째 축하 글을 남겨주세요.</p>';
    return;
  }
  list.innerHTML = entries.map((entry) => `
    <article class="guestbook-entry">
      <div class="guestbook-entry__head"><strong>${escapeHtml(entry.name)}</strong><time>${new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(new Date(entry.createdAt))}</time></div>
      <p>${escapeHtml(entry.message).replace(/\n/g, "<br>")}</p>
    </article>`).join("");
}

function setupGuestbook() {
  renderGuestbook();
  $("#guestbookForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true;
    const form = new FormData(event.currentTarget);
    const entry = { name: form.get("name").trim(), message: form.get("message").trim(), createdAt: new Date().toISOString() };
    try {
      await saveEntry("guestbook", entry);
      event.currentTarget.reset();
      await renderGuestbook();
      showToast("따뜻한 축하 글이 남겨졌어요.");
    } catch (error) {
      console.error(error);
      showToast("축하 글을 남기지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      submit.disabled = false;
    }
  });
}

function setupLightbox() {
  const lightbox = $("#lightbox");
  $$('[data-lightbox]').forEach((button) => button.addEventListener("click", () => {
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }));
  lightbox.addEventListener("click", () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  });
}

async function shareInvitation() {
  const data = { title: "박현진 · 이미라 결혼합니다", text: "2026년 9월 12일, 저희 두 사람의 결혼식에 초대합니다.", url: location.href };
  if (navigator.share) {
    try { await navigator.share(data); } catch (error) { if (error.name !== "AbortError") showToast("공유하지 못했어요."); }
  } else copyAddress();
}

async function copyAddress() {
  try { await navigator.clipboard.writeText(location.href); showToast("초대장 주소를 복사했어요."); }
  catch { showToast("주소창의 링크를 복사해 주세요."); }
}

function setupGlobalActions() {
  $("#addCalendar").addEventListener("click", addToCalendar);
  $("#shareButton").addEventListener("click", shareInvitation);
  $("#copyButton").addEventListener("click", copyAddress);
  const naverMapLink = $("#naverMapLink");
  naverMapLink.addEventListener("click", (event) => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) return;
    event.preventDefault();
    const webUrl = naverMapLink.href;
    const appUrl = naverMapLink.dataset.appHref;
    let fallbackTimer;
    const cancelFallback = () => {
      if (document.hidden) clearTimeout(fallbackTimer);
    };
    document.addEventListener("visibilitychange", cancelFallback, { once: true });
    fallbackTimer = setTimeout(() => {
      if (!document.hidden) window.location.href = webUrl;
    }, 1400);
    window.location.href = appUrl;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!$("#rsvpModal").hidden) closeModal();
    if (!$("#lightbox").hidden) { $("#lightbox").hidden = true; document.body.style.overflow = ""; }
  });
}

setupWelcome();
setupScrollEffects();
createPetals();
setupStorageMode();
setupRsvp();
setupGuestbook();
setupLightbox();
setupGlobalActions();
updateCountdown();
setInterval(updateCountdown, 1000);

"use strict";

const $ = (id) => document.getElementById(id);

function render(lesson) {
  $("claim").textContent = lesson.title;
  $("body").textContent = lesson.body;
  $("book").textContent = lesson.book;
  $("author").textContent = lesson.author || "";
  $("lesson").hidden = false;
  $("empty-state").hidden = true;
}

/**
 * FNV-1a over the date, so the day alone decides the lesson.
 *
 * Deliberately not `Math.random()` stored in the cache: a stored pick has to
 * be written before the first tab of the day can render, which puts a storage
 * round-trip on the critical path and loses the lesson entirely if the write
 * races a browser quit. A hash needs no state - every tab, and every window,
 * computes the same index from the same date with nothing shared.
 */
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/** Local date as YYYY-MM-DD. Local, so the lesson turns over at midnight. */
function today() {
  return new Date().toLocaleDateString("en-CA");
}

async function initLesson() {
  let lessons;
  try {
    const res = await fetch(chrome.runtime.getURL("lessons.json"));
    if (!res.ok) return;
    lessons = await res.json();
    if (Array.isArray(lessons)) lessons = lessons.filter(lesson =>
      lesson && ["title", "body", "book"].every(key => typeof lesson[key] === "string")
      && (!lesson.author || typeof lesson.author === "string"));
  } catch {
    return; // The wallpaper and setup hint remain available.
  }
  if (!Array.isArray(lessons) || lessons.length === 0) return;

  render(lessons[hash(today()) % lessons.length]);
}
initLesson();

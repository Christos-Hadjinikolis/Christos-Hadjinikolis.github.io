"use strict";

// The demo is same-origin. Fit its natural content so the article has one reading scroll.
document.querySelectorAll(".ec-demo-frame").forEach((frame) => {
  let observer;
  const fit = () => {
    const body = frame.contentDocument?.body;
    if (body) frame.style.height = `${Math.ceil(body.getBoundingClientRect().height) + 2}px`;
  };
  const connect = () => {
    observer?.disconnect();
    const body = frame.contentDocument?.body;
    if (!body) return;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(fit);
      observer.observe(body);
    }
    fit();
  };
  frame.addEventListener("load", connect);
  if (frame.contentDocument?.readyState === "complete") connect();
});

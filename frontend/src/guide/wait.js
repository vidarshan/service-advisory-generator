// resolves when `selector` is present in the DOM (or after the timeout, so a missing target never blocks the guide)
export const waitFor = (selector, timeout = 3000) =>
  new Promise((resolve) => {
    const start = Date.now();
    const tick = () => {
      if (document.querySelector(selector) || Date.now() - start > timeout) resolve();
      else setTimeout(tick, 100);
    };
    tick();
  });

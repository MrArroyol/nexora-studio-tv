/**
 * Nexora Studio TV — Android TV Remote (D-Pad) Spatial Navigation Engine
 *
 * Solves Android TV 9 WebView's broken built-in spatial navigation across all modals,
 * reorder lists ([↑]/[↓]), nested overflow scroll boxes, sliders (<input type="range">),
 * text inputs, and <select> elements.
 *
 * Guarantees:
 * - ArrowDown / ArrowUp ALWAYS progress strictly downward/upward and NEVER get trapped
 *   on [↑ Subir] / [↓ Bajar] buttons, disabled buttons, or range sliders.
 * - Reaches the VERY LAST focusable button of every settings panel (and back to the first).
 * - Smoothly scrolls both inner lists and the outer StudioModal container to keep focus centered.
 * - Automatically rescues focus if clicking [↑], [↓], or [Eliminar] disables or removes a button.
 * - Clean zone navigation in StudioModal: sidebar <-> content <-> header.
 */

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(', ');

const TEXT_INPUT_TYPES = new Set([
  'text',
  'url',
  'search',
  'email',
  'password',
  'tel',
  'number',
]);

function getDirectionFromEvent(e) {
  const k = e.key;
  const code = e.code;
  const kc = e.keyCode || e.which || 0;
  if (k === 'ArrowUp' || k === 'Up' || k === 'DPadUp' || code === 'ArrowUp' || kc === 38 || kc === 19) {
    return 'up';
  }
  if (k === 'ArrowDown' || k === 'Down' || k === 'DPadDown' || code === 'ArrowDown' || kc === 40 || kc === 20) {
    return 'down';
  }
  if (k === 'ArrowLeft' || k === 'Left' || k === 'DPadLeft' || code === 'ArrowLeft' || kc === 37 || kc === 21) {
    return 'left';
  }
  if (k === 'ArrowRight' || k === 'Right' || k === 'DPadRight' || code === 'ArrowRight' || kc === 39 || kc === 22) {
    return 'right';
  }
  return null;
}

function isSelectActivationKey(e) {
  const k = e.key;
  const kc = e.keyCode || e.which || 0;
  return k === 'Enter' || k === ' ' || kc === 13 || kc === 23 || kc === 66;
}

function isElementVisibleFocusable(el) {
  if (!el || el.disabled) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.getAttribute('aria-disabled') === 'true') return false;
  if (el.closest('[hidden], [aria-hidden="true"]')) return false;

  const rect = el.getBoundingClientRect();
  if (!rect || rect.width < 2 || rect.height < 2) return false;

  const style = window.getComputedStyle(el);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.pointerEvents === 'none' ||
    Number(style.opacity) === 0
  ) {
    return false;
  }
  return true;
}

export function getFocusableElements(root) {
  if (!root) return [];
  const raw = root.querySelectorAll(FOCUSABLE_SELECTOR);
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const el = raw[i];
    if (isElementVisibleFocusable(el)) {
      out.push(el);
    }
  }
  return out;
}

function isScrollableY(el) {
  if (!el || el === document.body || el === document.documentElement) return false;
  if (el.scrollHeight <= el.clientHeight + 4) return false;
  const style = window.getComputedStyle(el);
  const ov = style.overflowY;
  return ov === 'auto' || ov === 'scroll' || ov === 'overlay';
}

function findInnerScrollContainer(el, boundary) {
  let cur = el?.parentElement;
  while (cur && cur !== boundary && cur !== document.body) {
    if (isScrollableY(cur)) return cur;
    cur = cur.parentElement;
  }
  return null;
}

function findActiveNavScope() {
  const scopes = Array.from(document.querySelectorAll('[data-tv-nav-scope]')).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 10 && r.height > 10;
  });
  if (scopes.length > 0) {
    return scopes[scopes.length - 1];
  }
  return document.body;
}

function safeFocus(el) {
  if (!el || typeof el.focus !== 'function') return;
  try {
    el.focus({ preventScroll: true });
  } catch {
    el.focus();
  }
}

export function revealElementInScrollAncestors(el, boundary, edgeHint = null) {
  if (!el) return;
  let sc = el.parentElement;
  while (sc && sc !== document.body) {
    if (isScrollableY(sc)) {
      const scRect = sc.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();

      if (edgeHint === 'top') {
        sc.scrollTop = 0;
      } else if (edgeHint === 'bottom') {
        sc.scrollTop = sc.scrollHeight - sc.clientHeight;
      } else {
        const marginY = Math.min(72, scRect.height * 0.22);
        if (elRect.top < scRect.top + marginY || elRect.bottom > scRect.bottom - marginY) {
          const elCenter = elRect.top + elRect.height / 2;
          const scCenter = scRect.top + scRect.height / 2;
          const delta = elCenter - scCenter;
          sc.scrollTop = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + delta));
        }
      }
    }
    if (sc === boundary) break;
    sc = sc.parentElement;
  }
}

function isRectClippedOutOf(rect, containerRect) {
  return rect.bottom < containerRect.top + 4 || rect.top > containerRect.bottom - 4;
}

function measureList(elements) {
  return elements.map((el) => ({ el, rect: el.getBoundingClientRect() }));
}

function pickNearestByDistance(curRect, items) {
  if (!items || items.length === 0) return null;
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const item of items) {
    const ix = item.rect.left + item.rect.width / 2;
    const iy = item.rect.top + item.rect.height / 2;
    const dist = Math.hypot(ix - cx, iy - cy);
    if (dist < bestScore) {
      bestScore = dist;
      best = item.el;
    }
  }
  return best;
}

/**
 * 3-Stage Anti-Trap Spatial Solver
 *
 * Vertical (down/up):
 *   1. Filter strictly in vertical direction (monotonic Y progress -> impossible to loop or stall).
 *   2. Identify the immediate next visual row band (`nearestEdgeY +/- 28px`) across the FULL width.
 *   3. Prefer a same-column candidate ONLY if it is within 160px of `nearestEdgeY` (keeps grid
 *      navigation in-column without skipping sections); otherwise pick the closest-X candidate in
 *      the immediate next row band (guarantees immediate escape from right-aligned [↑]/[↓] buttons
 *      straight onto full-width or left-aligned controls below!).
 */
function findBestSpatialCandidate(curRect, candidates, dir) {
  if (!candidates || candidates.length === 0) return null;

  const curCenterX = curRect.left + curRect.width / 2;
  const curCenterY = curRect.top + curRect.height / 2;

  if (dir === 'down' || dir === 'up') {
    const isDown = dir === 'down';
    const eligible = candidates.filter(({ rect }) => {
      const cy = rect.top + rect.height / 2;
      if (isDown) {
        return cy > curCenterY + 6 && (rect.top >= curRect.bottom - 8 || cy >= curRect.bottom - 2);
      }
      return cy < curCenterY - 6 && (rect.bottom <= curRect.top + 8 || cy <= curRect.top + 2);
    });

    if (eligible.length === 0) return null;

    let nearestEdgeY = isDown ? Infinity : -Infinity;
    for (const c of eligible) {
      if (isDown) {
        if (c.rect.top < nearestEdgeY) nearestEdgeY = c.rect.top;
      } else if (c.rect.bottom > nearestEdgeY) {
        nearestEdgeY = c.rect.bottom;
      }
    }

    const bandTolerance = Math.max(26, Math.min(44, curRect.height * 0.9));
    const band = eligible.filter(({ rect }) =>
      isDown ? rect.top <= nearestEdgeY + bandTolerance : rect.bottom >= nearestEdgeY - bandTolerance
    );

    let bestBand = null;
    let bestBandScore = Infinity;
    for (const c of band) {
      const cx = c.rect.left + c.rect.width / 2;
      const dx = Math.abs(cx - curCenterX);
      const dy = isDown ? Math.max(0, c.rect.top - curRect.bottom) : Math.max(0, curRect.top - c.rect.bottom);
      const score = dx + dy * 0.25;
      if (score < bestBandScore) {
        bestBandScore = score;
        bestBand = c;
      }
    }

    // Check if there is a same-column candidate nearby (keeps 2/3-col cards aligned)
    let bestSameCol = null;
    let bestSameColDy = Infinity;
    let bestSameColDx = Infinity;

    for (const c of eligible) {
      const cx = c.rect.left + c.rect.width / 2;
      const overlapX = Math.min(curRect.right, c.rect.right) - Math.max(curRect.left, c.rect.left);
      const sameCol =
        overlapX > -10 || Math.abs(cx - curCenterX) <= Math.max(curRect.width, c.rect.width) * 0.6 + 28;
      if (!sameCol) continue;

      const dy = isDown ? Math.max(0, c.rect.top - curRect.bottom) : Math.max(0, curRect.top - c.rect.bottom);
      const dx = Math.abs(cx - curCenterX);
      if (dy < bestSameColDy - 6 || (Math.abs(dy - bestSameColDy) <= 6 && dx < bestSameColDx)) {
        bestSameColDy = dy;
        bestSameColDx = dx;
        bestSameCol = c;
      }
    }

    if (bestSameCol) {
      const pastBand = isDown
        ? bestSameCol.rect.top - nearestEdgeY
        : nearestEdgeY - bestSameCol.rect.bottom;
      if (pastBand <= 150) {
        return bestSameCol.el;
      }
    }

    return bestBand ? bestBand.el : eligible[0].el;
  }

  // Horizontal (left / right): strictly on the same visual row band
  const isRight = dir === 'right';
  const sameRow = candidates.filter(({ rect }) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const inDir = isRight ? cx > curCenterX + 4 : cx < curCenterX - 4;
    if (!inDir) return false;
    const rowTol = Math.max(22, Math.max(curRect.height, rect.height) * 0.85);
    return Math.abs(cy - curCenterY) <= rowTol;
  });

  if (sameRow.length === 0) return null;

  let bestHoriz = null;
  let bestHorizScore = Infinity;
  for (const c of sameRow) {
    const cx = c.rect.left + c.rect.width / 2;
    const cy = c.rect.top + c.rect.height / 2;
    const dx = isRight
      ? Math.max(0, c.rect.left - curRect.right) + Math.abs(cx - curCenterX) * 0.15
      : Math.max(0, curRect.left - c.rect.right) + Math.abs(cx - curCenterX) * 0.15;
    const dy = Math.abs(cy - curCenterY);
    const score = dx + dy * 1.4;
    if (score < bestHorizScore) {
      bestHorizScore = score;
      bestHoriz = c;
    }
  }
  return bestHoriz ? bestHoriz.el : null;
}

export function scrollAndFocusEdge(zoneEl, edge = 'bottom') {
  if (!zoneEl) return false;
  const focusables = getFocusableElements(zoneEl);
  if (focusables.length === 0) return false;
  const target = edge === 'top' ? focusables[0] : focusables[focusables.length - 1];
  safeFocus(target);
  revealElementInScrollAncestors(target, zoneEl, edge);
  return true;
}

export function focusFirstInScope(scopeEl) {
  const scope = scopeEl || findActiveNavScope();
  if (!scope) return false;
  const contentZone = scope.querySelector('[data-tv-nav-zone="content"]');
  const focusables = getFocusableElements(contentZone || scope);
  if (focusables.length === 0) return false;
  safeFocus(focusables[0]);
  revealElementInScrollAncestors(focusables[0], contentZone || scope, 'top');
  return true;
}

function shouldLetInputHandleKey(el, dir) {
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();

  if (tag === 'input') {
    const type = (el.type || 'text').toLowerCase();
    // Range sliders: Left/Right adjusts slider value; Up/Down ALWAYS exits slider!
    if (type === 'range') {
      return dir === 'left' || dir === 'right';
    }
    if (TEXT_INPUT_TYPES.has(type)) {
      if (dir === 'up' || dir === 'down') return false;
      if (type === 'number') return false;
      try {
        const val = String(el.value || '');
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? 0;
        if (dir === 'left') return !(start === 0 && end === 0);
        if (dir === 'right') return !(start === val.length && end === val.length);
      } catch {
        return false;
      }
    }
    return false;
  }

  if (tag === 'textarea') {
    try {
      const val = String(el.value || '');
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? 0;
      if (dir === 'up') return val.slice(0, start).includes('\n');
      if (dir === 'down') return val.slice(end).includes('\n');
      if (dir === 'left') return !(start === 0 && end === 0);
      if (dir === 'right') return !(start === val.length && end === val.length);
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Installs global capture-phase TV Remote D-Pad spatial navigation.
 * Returns a teardown function for React `useEffect`.
 */
export function installTvRemoteNavigation({ onBack } = {}) {
  const lastFocusByScope = new WeakMap();

  const rememberFocus = (el) => {
    if (!el || el === document.body) return;
    const scope = el.closest('[data-tv-nav-scope]') || document.body;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      lastFocusByScope.set(scope, {
        el,
        rect: {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        },
        zoneName: el.closest('[data-tv-nav-zone]')?.getAttribute('data-tv-nav-zone') || '',
      });
    }
  };

  const onFocusIn = (e) => {
    if (e.target && e.target instanceof HTMLElement) {
      rememberFocus(e.target);
    }
  };

  // Rescue focus right after clicking a button that becomes disabled or removed
  // (classic TV trap: clicking [↑] on row 1 or [↓] on row N-2 disables that button!)
  const scheduleFocusRescue = (originEl) => {
    if (!originEl || !(originEl instanceof HTMLElement)) return;
    const scope = originEl.closest('[data-tv-nav-scope]');
    if (!scope) return;
    const prevRect = originEl.getBoundingClientRect();
    const zoneEl = originEl.closest('[data-tv-nav-zone]') || scope;

    requestAnimationFrame(() => {
      const active = document.activeElement;
      const lostFocus =
        !active ||
        active === document.body ||
        !scope.contains(active) ||
        active.disabled ||
        !isElementVisibleFocusable(active);
      if (!lostFocus) return;

      const focusables = getFocusableElements(zoneEl);
      if (focusables.length === 0) return;
      const nearest = pickNearestByDistance(prevRect, measureList(focusables));
      if (nearest) {
        safeFocus(nearest);
        rememberFocus(nearest);
      }
    });
  };

  const onClickCapture = (e) => {
    const btn = e.target instanceof HTMLElement ? e.target.closest('button') : null;
    if (btn) scheduleFocusRescue(btn);
  };

  const handleMoveInZone = (scope, zoneEl, active, curRect, dir) => {
    const innerScroll = active ? findInnerScrollContainer(active, zoneEl) : null;

    // 1. If inside a nested scroll box (e.g. channel list or side overlay list), move within it first
    if (innerScroll && (dir === 'down' || dir === 'up')) {
      const innerFocusables = getFocusableElements(innerScroll).filter((el) => el !== active);
      const innerTarget = findBestSpatialCandidate(curRect, measureList(innerFocusables), dir);
      if (innerTarget) {
        const remainingInDir = findBestSpatialCandidate(
          innerTarget.getBoundingClientRect(),
          measureList(innerFocusables.filter((el) => el !== innerTarget)),
          dir
        );
        safeFocus(innerTarget);
        revealElementInScrollAncestors(
          innerTarget,
          zoneEl,
          remainingInDir ? null : dir === 'down' ? 'bottom' : 'top'
        );
        rememberFocus(innerTarget);
        return true;
      }

      // Reached end of inner scroll box -> cleanly escape to outer zone elements strictly beyond innerScroll!
      const innerRect = innerScroll.getBoundingClientRect();
      const outerFocusables = getFocusableElements(zoneEl).filter(
        (el) => el !== active && !innerScroll.contains(el)
      );
      const escapeTarget = findBestSpatialCandidate(innerRect, measureList(outerFocusables), dir);
      if (escapeTarget) {
        safeFocus(escapeTarget);
        revealElementInScrollAncestors(escapeTarget, zoneEl);
        rememberFocus(escapeTarget);
        return true;
      }
      return false;
    }

    // 2. Normal zone-wide spatial navigation
    const allZoneFocusables = getFocusableElements(zoneEl);
    const others = allZoneFocusables.filter((el) => {
      if (el === active) return false;
      // Ignore candidates visually clipped inside a DIFFERENT nested overflow-y scroll box
      const candInner = findInnerScrollContainer(el, zoneEl);
      if (candInner && candInner !== innerScroll) {
        if (isRectClippedOutOf(el.getBoundingClientRect(), candInner.getBoundingClientRect())) {
          return false;
        }
      }
      return true;
    });
    const measured = measureList(others);

    const target = findBestSpatialCandidate(curRect, measured, dir);
    if (target) {
      // Check if target is the very first or very last element vertically in this zone
      const targetRect = target.getBoundingClientRect();
      let edgeHint = null;
      if (dir === 'down' || dir === 'up') {
        const nextAfter = findBestSpatialCandidate(
          targetRect,
          measured.filter((m) => m.el !== target),
          dir
        );
        if (!nextAfter) edgeHint = dir === 'down' ? 'bottom' : 'top';
      }
      safeFocus(target);
      revealElementInScrollAncestors(target, zoneEl, edgeHint);
      rememberFocus(target);
      return true;
    }

    // 3. DOM-order vertical safety fallback (guarantees reaching the VERY LAST / VERY FIRST element!)
    if ((dir === 'down' || dir === 'up') && active && allZoneFocusables.length > 1) {
      const idx = allZoneFocusables.indexOf(active);
      if (dir === 'down' && idx >= 0 && idx < allZoneFocusables.length - 1) {
        // Only jump by DOM order if a later element is actually visually lower or at the bottom
        for (let j = idx + 1; j < allZoneFocusables.length; j += 1) {
          const cand = allZoneFocusables[j];
          const cr = cand.getBoundingClientRect();
          if (cr.top + cr.height / 2 > curRect.top + curRect.height / 2 + 4) {
            safeFocus(cand);
            revealElementInScrollAncestors(
              cand,
              zoneEl,
              j === allZoneFocusables.length - 1 ? 'bottom' : null
            );
            rememberFocus(cand);
            return true;
          }
        }
      } else if (dir === 'up' && idx > 0) {
        for (let j = idx - 1; j >= 0; j -= 1) {
          const cand = allZoneFocusables[j];
          const cr = cand.getBoundingClientRect();
          if (cr.top + cr.height / 2 < curRect.top + curRect.height / 2 - 4) {
            safeFocus(cand);
            revealElementInScrollAncestors(cand, zoneEl, j === 0 ? 'top' : null);
            rememberFocus(cand);
            return true;
          }
        }
      }
    }

    return false;
  };

  const onKeyDown = (e) => {
    const scope = findActiveNavScope();
    const isModalScope = scope !== document.body;

    // Android TV Back button handling when a modal is open
    if (
      (e.key === 'GoBack' || e.key === 'BrowserBack') &&
      isModalScope &&
      typeof onBack === 'function'
    ) {
      e.preventDefault();
      e.stopPropagation();
      onBack();
      return;
    }

    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Enter / Space / DPAD_CENTER on focusable <label tabindex="0"> file triggers
    if (isSelectActivationKey(e) && active) {
      if (active.tagName === 'LABEL' && active.hasAttribute('tabindex')) {
        const innerInput = active.querySelector('input');
        if (innerInput) {
          e.preventDefault();
          e.stopPropagation();
          innerInput.click();
          return;
        }
      }
      if (active.tagName === 'BUTTON' && isModalScope) {
        scheduleFocusRescue(active);
      }
    }

    // Fast page jump inside StudioModal with PageUp / PageDown / ChannelUp / ChannelDown / Home / End
    if (isModalScope) {
      const tag = active?.tagName?.toLowerCase();
      if (tag !== 'input' && tag !== 'textarea') {
        const contentZone = scope.querySelector('[data-tv-nav-zone="content"]') || scope;
        if (e.key === 'Home' || e.key === 'End') {
          if (scrollAndFocusEdge(contentZone, e.key === 'Home' ? 'top' : 'bottom')) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
        }
        if (
          e.key === 'PageDown' ||
          e.key === 'ChannelDown' ||
          e.key === 'PageUp' ||
          e.key === 'ChannelUp'
        ) {
          const isDown = e.key === 'PageDown' || e.key === 'ChannelDown';
          const focusables = getFocusableElements(contentZone);
          if (focusables.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            const curIdx = active ? focusables.indexOf(active) : -1;
            const nextIdx = isDown
              ? Math.min(focusables.length - 1, (curIdx < 0 ? 0 : curIdx) + 12)
              : Math.max(0, (curIdx < 0 ? focusables.length - 1 : curIdx) - 12);
            const target = focusables[nextIdx];
            safeFocus(target);
            revealElementInScrollAncestors(
              target,
              contentZone,
              nextIdx === focusables.length - 1 ? 'bottom' : nextIdx === 0 ? 'top' : null
            );
            rememberFocus(target);
            return;
          }
        }
      }
    }

    const dir = getDirectionFromEvent(e);
    if (!dir) return;

    // On main TV canvas (no modal open), only handle D-Pad if an interactive element is focused
    // or inside NexoraHome (which has data-tv-nav-scope="home")
    if (!isModalScope) {
      if (!active || active === document.body) {
        const mainFocusables = getFocusableElements(document.body);
        if (mainFocusables.length > 0) {
          e.preventDefault();
          safeFocus(mainFocusables[0]);
          rememberFocus(mainFocusables[0]);
        }
        return;
      }
    }

    // Respect text cursor / range slider left-right adjustment
    if (active && scope.contains(active) && shouldLetInputHandleKey(active, dir)) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    const headerZone = scope.querySelector('[data-tv-nav-zone="header"]');
    const sidebarZone = scope.querySelector('[data-tv-nav-zone="sidebar"]');
    const contentZone = scope.querySelector('[data-tv-nav-zone="content"]');
    const hasZones = Boolean(contentZone);

    // If focus is currently outside the active modal scope or lost to body/disabled element:
    const activeValid =
      active && active !== document.body && scope.contains(active) && isElementVisibleFocusable(active);

    if (!activeValid) {
      const mem = lastFocusByScope.get(scope);
      const startZone =
        (mem?.zoneName && scope.querySelector(`[data-tv-nav-zone="${mem.zoneName}"]`)) ||
        contentZone ||
        scope;
      const focusables = getFocusableElements(startZone);
      if (focusables.length > 0) {
        let target = null;
        if (mem?.rect) {
          target =
            findBestSpatialCandidate(mem.rect, measureList(focusables), dir) ||
            pickNearestByDistance(mem.rect, measureList(focusables));
        }
        if (!target) {
          target = dir === 'up' ? focusables[focusables.length - 1] : focusables[0];
        }
        safeFocus(target);
        revealElementInScrollAncestors(target, startZone);
        rememberFocus(target);
      }
      return;
    }

    const curZone = hasZones
      ? active.closest('[data-tv-nav-zone]') || contentZone || scope
      : scope;
    const curZoneName = curZone?.getAttribute?.('data-tv-nav-zone') || '';
    const curRect = active.getBoundingClientRect();

    // Try moving inside the current zone first
    if (handleMoveInZone(scope, curZone, active, curRect, dir)) {
      return;
    }

    // Cross-zone transitions inside StudioModal (header <-> sidebar <-> content)
    if (hasZones) {
      // content -> Left -> active sidebar tab (or nearest sidebar tab)
      if (curZoneName === 'content' && dir === 'left' && sidebarZone) {
        const activeTabBtn =
          sidebarZone.querySelector('[data-tv-active-tab="true"]') ||
          pickNearestByDistance(curRect, measureList(getFocusableElements(sidebarZone)));
        if (activeTabBtn && isElementVisibleFocusable(activeTabBtn)) {
          safeFocus(activeTabBtn);
          revealElementInScrollAncestors(activeTabBtn, sidebarZone);
          rememberFocus(activeTabBtn);
          return;
        }
      }

      // sidebar -> Right -> first visible focusable in content
      if (curZoneName === 'sidebar' && dir === 'right' && contentZone) {
        const contentRect = contentZone.getBoundingClientRect();
        const contentItems = measureList(getFocusableElements(contentZone));
        const visibleItems = contentItems.filter((m) => !isRectClippedOutOf(m.rect, contentRect));
        const target =
          pickNearestByDistance(curRect, visibleItems.length > 0 ? visibleItems : contentItems) ||
          contentItems[0]?.el;
        if (target) {
          safeFocus(target);
          revealElementInScrollAncestors(target, contentZone);
          rememberFocus(target);
          return;
        }
      }

      // content or sidebar -> Up from top -> header zone (↑ Inicio / ↓ Final / Volver a TV)
      if ((curZoneName === 'content' || curZoneName === 'sidebar') && dir === 'up' && headerZone) {
        const headerItems = measureList(getFocusableElements(headerZone));
        const target = pickNearestByDistance(curRect, headerItems) || headerItems[0]?.el;
        if (target) {
          safeFocus(target);
          rememberFocus(target);
          return;
        }
      }

      // header -> Down -> content zone (first visible focusable)
      if (curZoneName === 'header' && dir === 'down' && contentZone) {
        const contentRect = contentZone.getBoundingClientRect();
        const contentItems = measureList(getFocusableElements(contentZone));
        const visibleItems = contentItems.filter((m) => !isRectClippedOutOf(m.rect, contentRect));
        const target = (visibleItems[0] || contentItems[0])?.el;
        if (target) {
          safeFocus(target);
          revealElementInScrollAncestors(target, contentZone);
          rememberFocus(target);
          return;
        }
      }
    }

    // At the absolute top or bottom edge of a scrollable zone: make sure scroll reaches exact edge
    if (dir === 'down' && isScrollableY(curZone)) {
      curZone.scrollTop = curZone.scrollHeight - curZone.clientHeight;
    } else if (dir === 'up' && isScrollableY(curZone)) {
      curZone.scrollTop = 0;
    }
  };

  window.addEventListener('keydown', onKeyDown, { capture: true });
  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('click', onClickCapture, true);

  return () => {
    window.removeEventListener('keydown', onKeyDown, { capture: true });
    document.removeEventListener('focusin', onFocusIn, true);
    document.removeEventListener('click', onClickCapture, true);
  };
}

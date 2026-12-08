// ============================================================
// POINTER / MOUSE TRACKING
// ============================================================

window.mouseX = null;
window.mouseY = null;


let stageSpriteDrag = null;
function stagePointFromEvent(e) {
  if (!canvas) return {x:0,y:0};
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX-r.left)/r.width)*480-240, y: 180-((e.clientY-r.top)/r.height)*360 };
}
function spriteHitTest(pt, sp) {
  const target = sp || state.sprite;
  if (!target || target.deleted || !target.visible) return false;
  const half = Math.max(22, 44 * ((Number(target.size) || 100) / 100));
  return Math.abs(pt.x - target.x) <= half && Math.abs(pt.y - target.y) <= half;
}
function findTopSpriteAt(pt) {
  const list = Array.isArray(state.sprites) && state.sprites.length ? state.sprites : [state.sprite];
  for (let i = list.length - 1; i >= 0; i--) {
    if (spriteHitTest(pt, list[i])) return { sprite: list[i], index: i };
  }
  return null;
}
if (canvas) {
  canvas.addEventListener("pointerdown", e => {
    const canDrag = !state.isRunning || state.dragMode === "draggable";
    if (!canDrag || e.button !== 0) return;
    const pt = stagePointFromEvent(e);
    const hit = findTopSpriteAt(pt);
    if (!hit) return;
    if (hit.index !== state.activeSpriteIndex && typeof window.selectSpriteByIndex === "function") {
      window.selectSpriteByIndex(hit.index);
    }
    stageSpriteDrag = {
      id: e.pointerId,
      sprite: hit.sprite,
      dx: hit.sprite.x - pt.x,
      dy: hit.sprite.y - pt.y
    };
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", e => {
    const pt = stagePointFromEvent(e);
    if (stageSpriteDrag && stageSpriteDrag.id === e.pointerId) {
      const sp = stageSpriteDrag.sprite || state.sprite;
      sp.x = Math.round(Math.max(-240, Math.min(240, pt.x + stageSpriteDrag.dx)));
      sp.y = Math.round(Math.max(-180, Math.min(180, pt.y + stageSpriteDrag.dy)));
      renderStage();
      return;
    }
    if (!state.isRunning || state.dragMode === "draggable") {
      canvas.style.cursor = findTopSpriteAt(pt) ? "grab" : "";
    } else {
      canvas.style.cursor = "";
    }
  });
  const endStageDrag = e => {
    if (stageSpriteDrag && stageSpriteDrag.id === e.pointerId) {
      stageSpriteDrag = null;
      canvas.style.cursor = "";
    }
  };
  canvas.addEventListener("pointerup", endStageDrag);
  canvas.addEventListener("pointercancel", endStageDrag);
}

function updatePointerPosition(e) {

  if (!e) {
    return;
  }

  if (
    typeof e.clientX === "number" &&
    typeof e.clientY === "number"
  ) {

    window.mouseX =
      e.clientX;

    window.mouseY =
      e.clientY;
  }
}


if (canvas) {

  canvas.addEventListener(
    "pointermove",
    (e) => {
      updatePointerPosition(e);
    },
    { passive: true }
  );

  canvas.addEventListener(
    "mousemove",
    (e) => {
      updatePointerPosition(e);
    },
    { passive: true }
  );

  canvas.addEventListener(
    "touchmove",
    (e) => {

      if (
        e.touches &&
        e.touches[0]
      ) {

        window.mouseX =
          e.touches[0].clientX;

        window.mouseY =
          e.touches[0].clientY;
      }

    },
    { passive: true }
  );
}


// ============================================================
// DIRECTION
// ============================================================

function normalizeDirection(
  direction
) {

  let result =
    Number(direction) % 360;

  if (!Number.isFinite(result)) {
    result = 90;
  }

  if (result < 0) {
    result += 360;
  }

  return result;
}


// ============================================================
// CLAMP
// ============================================================

function clamp(
  value,
  min,
  max
) {

  return Math.max(
    min,
    Math.min(
      max,
      value
    )
  );
}


// ============================================================
// RANDOM POSITION
// ============================================================

function getRandomPosition() {

  if (!canvas) {

    return {
      x: 0,
      y: 0
    };
  }

  const maxX =
    canvas.width / 2 - 25;

  const maxY =
    canvas.height / 2 - 25;

  return {

    x:
      Math.random() *
        (maxX * 2) -
      maxX,

    y:
      Math.random() *
        (maxY * 2) -
      maxY
  };
}


// ============================================================
// MOUSE POSITION
// ============================================================

function getMousePosition() {

  if (!canvas) {

    return {
      x: 0,
      y: 0
    };
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const mouseScreenX =
    typeof window.mouseX === "number"
      ? window.mouseX
      : rect.left +
        rect.width / 2;

  const mouseScreenY =
    typeof window.mouseY === "number"
      ? window.mouseY
      : rect.top +
        rect.height / 2;

  return {

    x:
      (
        mouseScreenX -
        rect.left
      ) *
        scaleX -
      canvas.width / 2,

    y:
      -(
        (
          mouseScreenY -
          rect.top
        ) *
          scaleY -
        canvas.height / 2
      )
  };
}


// ============================================================
// SPRITE INFO
// ============================================================

function updateSpriteInfo() {
  const sp = state.sprite || {};
  const hasSprite = !sp.deleted;
  const active = document.activeElement;

  const spriteName = document.getElementById("sprite-name");
  const spriteX = document.getElementById("sprite-x");
  const spriteY = document.getElementById("sprite-y");
  const spriteDir = document.getElementById("sprite-dir");
  const spriteSize = document.getElementById("sprite-size");
  const showBtn = document.getElementById("sprite-show-btn");
  const hideBtn = document.getElementById("sprite-hide-btn");

  if (spriteName && active !== spriteName) {
    spriteName.value = hasSprite ? (sp.name || "Sprite") : "";
    spriteName.disabled = !hasSprite;
  }
  if (spriteX && active !== spriteX) {
    spriteX.value = hasSprite ? Math.round(sp.x || 0) : "";
    spriteX.disabled = !hasSprite;
  }
  if (spriteY && active !== spriteY) {
    spriteY.value = hasSprite ? Math.round(sp.y || 0) : "";
    spriteY.disabled = !hasSprite;
  }
  if (spriteDir && active !== spriteDir) {
    spriteDir.value = hasSprite ? Math.round(normalizeDirection(sp.direction ?? 90)) : "";
    spriteDir.disabled = !hasSprite;
  }
  if (spriteSize && active !== spriteSize) {
    spriteSize.value = hasSprite ? Math.round(sp.size ?? 100) : "";
    spriteSize.disabled = !hasSprite;
  }
  if (showBtn && hideBtn) {
    const vis = hasSprite && sp.visible !== false;
    showBtn.classList.toggle("active", hasSprite && vis);
    hideBtn.classList.toggle("active", hasSprite && !vis);
    showBtn.disabled = !hasSprite;
    hideBtn.disabled = !hasSprite;
  }
}

(function bindSpriteControlInputs() {
  const spriteName = document.getElementById("sprite-name");
  const spriteX = document.getElementById("sprite-x");
  const spriteY = document.getElementById("sprite-y");
  const spriteDir = document.getElementById("sprite-dir");
  const spriteSize = document.getElementById("sprite-size");
  const showBtn = document.getElementById("sprite-show-btn");
  const hideBtn = document.getElementById("sprite-hide-btn");

  if (spriteName) {
    spriteName.addEventListener("input", () => {
      if (!state.sprite || state.sprite.deleted) return;
      state.sprite.name = spriteName.value || "Sprite";
      if (typeof window.renderSpriteList === "function") window.renderSpriteList();
    });
  }
  if (spriteX) {
    spriteX.addEventListener("input", () => {
      if (!state.sprite || state.sprite.deleted) return;
      const v = Number(spriteX.value);
      if (Number.isFinite(v)) {
        state.sprite.x = Math.max(-240, Math.min(240, v));
        renderStage();
      }
    });
  }
  if (spriteY) {
    spriteY.addEventListener("input", () => {
      if (!state.sprite || state.sprite.deleted) return;
      const v = Number(spriteY.value);
      if (Number.isFinite(v)) {
        state.sprite.y = Math.max(-180, Math.min(180, v));
        renderStage();
      }
    });
  }
  if (spriteDir) {
    spriteDir.addEventListener("input", () => {
      if (!state.sprite || state.sprite.deleted) return;
      const v = Number(spriteDir.value);
      if (Number.isFinite(v)) {
        state.sprite.direction = v;
        renderStage();
      }
    });
  }
  if (spriteSize) {
    spriteSize.addEventListener("input", () => {
      if (!state.sprite || state.sprite.deleted) return;
      const v = Number(spriteSize.value);
      if (Number.isFinite(v)) {
        state.sprite.size = Math.max(5, Math.min(500, v));
        renderStage();
      }
    });
  }
  if (showBtn) {
    showBtn.addEventListener("click", () => {
      if (!state.sprite || state.sprite.deleted) return;
      state.sprite.visible = true;
      renderStage();
      if (typeof window.renderSpriteList === "function") window.renderSpriteList();
    });
  }
  if (hideBtn) {
    hideBtn.addEventListener("click", () => {
      if (!state.sprite || state.sprite.deleted) return;
      state.sprite.visible = false;
      renderStage();
      if (typeof window.renderSpriteList === "function") window.renderSpriteList();
    });
  }
})();


// ============================================================
// LOOKS HELPERS
// ============================================================

const costumeList =
  COSTUME_DEFINITIONS.map(
    (costume) =>
      costume.name
  );

const backdropList =
  BACKDROP_DEFINITIONS.map(
    (backdrop) =>
      backdrop.name
  );


function getCostumeNumber() {

  const index =
    costumeList.indexOf(
      state.sprite.costume
    );

  return index >= 0
    ? index + 1
    : 1;
}


function getBackdropNumber() {

  const index =
    backdropList.indexOf(
      state.backdrop.current
    );

  return index >= 0
    ? index + 1
    : 1;
}


function nextCostume() {

  let index =
    costumeList.indexOf(
      state.sprite.costume
    );

  if (index < 0) {

    index = 0;

  } else {

    index =
      (
        index + 1
      ) %
      costumeList.length;
  }

  state.sprite.costume =
    costumeList[index];
}


function nextBackdrop() {

  let index =
    backdropList.indexOf(
      state.backdrop.current
    );

  if (index < 0) {

    index = 0;

  } else {

    index =
      (
        index + 1
      ) %
      backdropList.length;
  }

  state.backdrop.current =
    backdropList[index];
}


// ============================================================
// GRAPHIC EFFECT HELPERS
// ============================================================

function getGraphicEffectValue(
  effect
) {

  if (
    !GRAPHIC_EFFECT_NAMES.includes(
      effect
    )
  ) {

    return 0;
  }

  return Number(
    state.sprite.graphicEffects[effect]
  ) || 0;
}


function normalizeColorEffect(
  value
) {

  let result =
    Number(value) || 0;

  result =
    result % 200;

  if (result < 0) {
    result += 200;
  }

  return result;
}


function setGraphicEffect(
  effect,
  value
) {

  if (
    !GRAPHIC_EFFECT_NAMES.includes(
      effect
    )
  ) {

    return;
  }

  const number =
    Number(value);

  if (!Number.isFinite(number)) {
    return;
  }

  switch (effect) {

    case "color":

      state.sprite.graphicEffects.color =
        normalizeColorEffect(number);

      break;

    case "ghost":

      state.sprite.graphicEffects.ghost =
        clamp(
          number,
          0,
          100
        );

      break;

    case "brightness":

      state.sprite.graphicEffects.brightness =
        clamp(
          number,
          -100,
          100
        );

      break;

    default:

      state.sprite.graphicEffects[effect] =
        clamp(
          number,
          -100,
          100
        );

      break;
  }
}


function changeGraphicEffect(
  effect,
  amount
) {

  if (
    !GRAPHIC_EFFECT_NAMES.includes(
      effect
    )
  ) {

    return;
  }

  const current =
    getGraphicEffectValue(effect);

  const number =
    Number(amount);

  if (!Number.isFinite(number)) {
    return;
  }

  setGraphicEffect(
    effect,
    current + number
  );
}


function clearGraphicEffects() {

  state.sprite.graphicEffects = {

    color: 0,
    fisheye: 0,
    whirl: 0,
    pixelate: 0,
    mosaic: 0,
    brightness: 0,
    ghost: 0
  };
}


// ============================================================
// BUBBLE HELPERS
// ============================================================

function setBubble(
  text,
  type = "say"
) {

  state.sprite.sayText =
    text || "";

  state.sprite.bubbleType =
    type === "think"
      ? "think"
      : "say";

  renderStage();
}


async function waitWhileRunning(
  seconds
) {

  const safeSeconds =
    Number.isFinite(
      Number(seconds)
    )
      ? Math.max(
          0,
          Number(seconds)
        )
      : 0;

  const endTime =
    performance.now() +
    safeSeconds * 1000;

  while (
    state.isRunning &&
    performance.now() <
      endTime
  ) {

    await new Promise(
      (resolve) =>
        setTimeout(
          resolve,
          50
        )
    );
  }
}



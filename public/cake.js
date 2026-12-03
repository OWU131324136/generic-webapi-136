const sponges = [
  { id: 'vanilla', name: 'プレーン', flavor: 'プレーン・バニラ', color: '#f4dfba' },
  { id: 'strawberry', name: 'いちご', flavor: 'ピンク・いちご', color: '#efb5bd' },
  { id: 'chocolate', name: 'チョコ', flavor: 'チョコレート', color: '#86594e' },
  { id: 'matcha', name: '抹茶', flavor: '抹茶・グリーン', color: '#9eae78' },
  { id: 'blue', name: 'ブルー', flavor: 'ブルー・水色', color: '#9bcbd4' },
  { id: 'purple', name: '紫いも', flavor: 'パープル・紫いも', color: '#b49acb' },
  { id: 'lemon', name: 'レモン', flavor: 'イエロー・レモン', color: '#efcf74' },
];

const creams = [
  { id: 'white', name: 'ホワイト', fullName: 'ホワイトクリーム', color: '#fff4e8' },
  { id: 'strawberry', name: 'いちご', fullName: 'いちごクリーム', color: '#efa0ae' },
  { id: 'chocolate', name: 'チョコ', fullName: 'チョコクリーム', color: '#795148' },
  { id: 'matcha', name: '抹茶', fullName: '抹茶クリーム', color: '#a0aa70' },
  { id: 'blue', name: 'ブルー', fullName: 'ブルークリーム', color: '#9bcbd8' },
  { id: 'purple', name: 'パープル', fullName: 'パープルクリーム', color: '#b29acd' },
  { id: 'pink', name: 'ピンク', fullName: 'ピンククリーム', color: '#e797bd' },
  { id: 'pistachio', name: 'ピスタチオ', fullName: 'ピスタチオクリーム', color: '#b4bb83' },
];

const toppings = [
  { id: 'strawberry', name: 'いちご', icon: '🍓' },
  { id: 'blueberry', name: 'ブルーベリー', icon: '🫐' },
  { id: 'orange', name: 'みかん', icon: '🍊' },
  { id: 'kiwi', name: 'キウイ', icon: '🥝' },
  { id: 'pineapple', name: 'パイナップル', icon: '🍍' },
  { id: 'chocolate', name: 'チョコ', icon: '🍫' },
];

const decorations = [
  { id: 'ribbon', name: 'リボン', icon: '🎀', className: 'decor-bow' },
  { id: 'heart', name: 'ハート', icon: '♥' },
  { id: 'star', name: '星', icon: '★' },
  { id: 'sparkle', name: 'キラキラ', icon: '✧' },
  { id: 'flower', name: '食べられるお花', icon: '✿' },
  { id: 'candle', name: 'ろうそく', icon: '🕯️', className: 'decor-candle' },
  { id: 'plaque', name: 'チョコプレート', icon: 'Happy', className: 'decor-plaque' },
  { id: 'pearl', name: 'パール', icon: '●' },
  { id: 'sprinkles', name: 'カラースプリンクル', icon: '• • •', className: 'decor-sprinkles' },
  { id: 'cream-flower', name: 'クリームのお花', icon: '❀' },
];
const candleOptions = decorations.filter((item) => item.id === 'candle');
const candleStripePalette = ['#b49acb', '#68b96e', '#efa9c7'];

const decorColors = [
  { id: 'rose', label: 'ローズ', color: '#d66c85' },
  { id: 'pink', label: 'ベビーピンク', color: '#f2a7c0' },
  { id: 'gold', label: 'シャンパンゴールド', color: '#d7ad62' },
  { id: 'mint', label: 'ミント', color: '#80a995' },
  { id: 'lilac', label: 'ライラック', color: '#9e83bb' },
  { id: 'blue', label: 'スカイブルー', color: '#77aabd' },
];

const defaults = {
  name: '', sponge: null, cream: null, creamStyle: 'smooth',
  tiers: 1, toppings: [], decorations: [], ink: [],
  decorColor: 'rose', decorPosition: 'around', candleColor: '#b49acb', candleColorCustom: false, inkSurface: 'top',
  inkColor: '#684139', inkWidth: 1.8,
};

const state = structuredClone(defaults);
const $ = (selector) => document.querySelector(selector);
const byId = (items, id) => items.find((item) => item.id === id);
let currentStage = 0;
let selectedItemId = null;
let draggedItemId = null;
let previewRotation = 0;
let rotatingScene = false;
let rotationStartX = 0;
let rotationStartAngle = 0;
let drawingMode = false;
let drawingTool = 'pen';
let inkSurface = state.inkSurface;
let activeInkStroke = null;

function renderChoiceCards(containerId, items, group, selectedId) {
  const container = document.getElementById(containerId);
  container.replaceChildren(...items.map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `choice-card${item.id === selectedId ? ' selected' : ''}`;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(item.id === selectedId));
    button.setAttribute('aria-label', item.flavor || item.fullName);
    button.innerHTML = `<span class="swatch" style="background:${item.color}"></span><span class="choice-name"></span>`;
    button.querySelector('.choice-name').textContent = item.name;
    button.addEventListener('click', () => {
      state[group] = item.id;
      renderChoiceCards(containerId, items, group, item.id);
      renderCake({ drop: group === 'sponge', animateType: group === 'cream' ? 'cream' : '' });
      renderWorkflow();
    });
    return button;
  }));
}

function renderSegments(containerId, items, group) {
  const container = document.getElementById(containerId);
  container.replaceChildren(...items.map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `segment${state[group] === item.id ? ' selected' : ''}`;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(state[group] === item.id));
    button.innerHTML = item.icon ? `<span class="shape-icon">${item.icon}</span><span></span>` : '';
    const label = button.querySelector('span:last-child') || button;
    label.textContent = item.name;
    button.addEventListener('click', () => {
      state[group] = item.id;
      renderSegments(containerId, items, group);
      renderCake({ drop: group === 'tiers' && Boolean(state.sponge) });
    });
    return button;
  }));
}

function renderToggles(containerId, items, selected, onAdd) {
  const container = document.getElementById(containerId);
  container.replaceChildren(...items.map((item) => {
    const count = selected.filter((piece) => piece.id === item.id).length;
    const button = document.createElement('button');
    button.type = 'button';
    const isCandle = item.id === 'candle';
    button.className = `choice-chip${count ? ' selected' : ''}${isCandle ? ' candle-add-button' : ''}`;
    button.setAttribute('aria-label', isCandle
      ? `ろうそくを1本追加${count ? `（配置済み ${count}本）` : ''}`
      : `${item.name}をケーキに追加${count ? `（配置済み ${count}個）` : ''}`);
    const icon = document.createElement('span');
    icon.className = 'chip-emoji';
    icon.textContent = item.icon;
    const label = document.createElement('span');
    label.textContent = isCandle ? 'ろうそくを1本追加' : count ? `${item.name} ×${count}` : item.name;
    button.append(icon, label);
    if (isCandle) {
      const counter = document.createElement('span');
      counter.className = 'candle-count';
      counter.textContent = `${count}本`;
      button.append(counter);
    }
    button.addEventListener('click', () => onAdd(item.id));
    return button;
  }));
}

function createInstanceId() {
  return globalThis.crypto?.randomUUID?.() || `piece-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function allPlacedItems() {
  return [
    ...state.toppings.map((piece) => ({ ...piece, kind: 'topping' })),
    ...state.decorations.map((piece) => ({ ...piece, kind: 'decoration' })),
  ];
}

function itemDefinition(piece) {
  return byId(piece.kind === 'topping' ? toppings : decorations, piece.id);
}

function labelForItem(piece) {
  const definition = itemDefinition(piece);
  return `${definition?.name || '飾り'} ${piece.kind === 'topping' ? '（フルーツ）' : '（デコレーション）'}`;
}

function addChoice(group) {
  const isTopping = group === 'toppings';
  const items = isTopping ? toppings : candleOptions;
  const containerId = isTopping ? 'topping-choices' : 'decoration-choices';
  return (id) => {
    const source = byId(items, id);
    if (!source) return;
    const index = allPlacedItems().length;
    const placement = state.decorPosition;
    const candleIndex = state.decorations.filter((piece) => piece.id === 'candle').length;
    let x = 50;
    let y = 50;
    if (id === 'candle') {
      const angle = candleIndex * 2.399963;
      if (placement === 'front') {
        x = 27 + ((candleIndex * 31) % 46);
        y = 69 + (candleIndex % 2) * 5;
      } else {
        const radius = placement === 'top' ? 8 + (candleIndex % 2) * 5 : 17 + (candleIndex % 2) * 8;
        x = 50 + Math.cos(angle) * radius;
        y = 50 + Math.sin(angle) * radius;
      }
    } else if (placement === 'side') {
      x = (index * 31 + 18) % 100;
      y = 34 + (index % 3) * 12;
    } else if (placement === 'front') {
      x = 24 + ((index * 29) % 53);
      y = index % 2 ? 76 : 66;
    } else {
      const angle = index * 2.399963;
      const radius = placement === 'around' ? 31 + (index % 3) * 3 : 12 + (index % 4) * 5;
      x = 50 + Math.cos(angle) * radius;
      y = 50 + Math.sin(angle) * radius;
    }
    const piece = {
      uid: createInstanceId(), id, x, y, size: 1, rotation: 0,
      surface: placement === 'side' && id !== 'candle' ? 'side' : 'top', lift: 0,
      color: isTopping ? '' : id === 'candle'
        ? state.candleColorCustom ? state.candleColor : candleStripePalette[candleIndex % candleStripePalette.length]
        : byId(decorColors, state.decorColor).color,
    };
    state[group] = [...state[group], piece];
    selectedItemId = piece.uid;
    renderToggles(containerId, items, state[group], addChoice(group));
    renderCake({ animateUid: piece.uid });
  };
}

function normalizeInstances(entries, group) {
  const definitions = group === 'toppings' ? toppings : decorations;
  return (Array.isArray(entries) ? entries : []).flatMap((entry, index) => {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (!byId(definitions, id)) return [];
    const old = typeof entry === 'object' && entry ? entry : {};
    return [{
      uid: typeof old.uid === 'string' && old.uid ? old.uid : `${group}-${index}-${createInstanceId()}`,
      id,
      x: Number.isFinite(Number(old.x)) ? Math.max(5, Math.min(95, Number(old.x))) : 50,
      y: Number.isFinite(Number(old.y)) ? Math.max(5, Math.min(95, Number(old.y))) : 50,
      size: Number.isFinite(Number(old.size)) ? Math.max(.5, Math.min(1.8, Number(old.size))) : 1,
      rotation: Number.isFinite(Number(old.rotation)) ? Number(old.rotation) : 0,
      rotationX: Number.isFinite(Number(old.rotationX)) ? Number(old.rotationX) : 0,
      rotationY: Number.isFinite(Number(old.rotationY)) ? Number(old.rotationY) : 0,
      surface: old.surface === 'side' ? 'side' : 'top',
      lift: Number.isFinite(Number(old.lift)) ? Math.max(0, Math.min(40, Number(old.lift))) : 0,
      color: group === 'decorations' && typeof old.color === 'string' ? old.color
        : group === 'decorations' && id === 'candle' ? state.candleColor : byId(decorColors, state.decorColor).color,
    }];
  });
}

function normalizeInkStrokes(entries) {
  return (Array.isArray(entries) ? entries : []).flatMap((stroke) => {
    if (!stroke || !Array.isArray(stroke.points)) return [];
    const surface = stroke.surface === 'side' ? 'side' : 'top';
    const points = stroke.points.flatMap((point) => {
      if (!point || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y))) return [];
      return [{
        x: surface === 'side' ? Math.max(-6400, Math.min(12800, Number(point.x))) : Math.max(2, Math.min(98, Number(point.x))),
        y: Math.max(2, Math.min(98, Number(point.y))),
      }];
    });
    if (!points.length) return [];
    const color = /^#[\da-f]{6}$/i.test(stroke.color) ? stroke.color : state.inkColor;
    const width = Number.isFinite(Number(stroke.width)) ? Math.max(.5, Math.min(5, Number(stroke.width))) : 1.8;
    const tier = ['tier-one', 'tier-two', 'tier-three'].includes(stroke.tier) ? stroke.tier : 'tier-one';
    return [{
      points,
      color,
      width,
      tool: stroke.tool === 'eraser' ? 'eraser' : 'pen',
      surface,
      tier,
    }];
  });
}

function inkPathData(points) {
  if (!points.length) return '';
  const [first, ...rest] = points;
  const start = `M ${first.x} ${first.y}`;
  return rest.length ? `${start} ${rest.map((point) => `L ${point.x} ${point.y}`).join(' ')}` : `${start} l .01 0`;
}

function makeInkPath(stroke, { mask = '' } = {}) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.classList.add('cake-ink-stroke');
  path.setAttribute('d', inkPathData(stroke.points));
  path.setAttribute('stroke', stroke.color || '#684139');
  path.setAttribute('stroke-width', String(stroke.width || 1.8));
  if (mask) path.setAttribute('mask', `url(#${mask})`);
  return path;
}

function inkBelongsToLayer(stroke, layer) {
  const surface = layer.dataset.surface || 'top';
  return surface === 'top' && (stroke.surface || 'top') === 'top';
}

function renderCakeInkLayer(layer) {
  layer.replaceChildren();
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  layer.append(defs);
  state.ink.forEach((stroke, index) => {
    if (!inkBelongsToLayer(stroke, layer)) return;
    if (stroke.tool === 'eraser') return;
    const laterErasures = state.ink.slice(index + 1).filter((operation) => operation.tool === 'eraser' && inkBelongsToLayer(operation, layer));
    let maskId = '';
    if (laterErasures.length) {
      maskId = `ink-mask-${createInstanceId()}`;
      const mask = document.createElementNS('http://www.w3.org/2000/svg', 'mask');
      mask.id = maskId;
      mask.setAttribute('maskUnits', 'userSpaceOnUse');
      mask.setAttribute('maskContentUnits', 'userSpaceOnUse');
      mask.setAttribute('mask-type', 'luminance');
      mask.setAttribute('x', '0'); mask.setAttribute('y', '0');
      mask.setAttribute('width', '100'); mask.setAttribute('height', '100');
      const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      background.setAttribute('width', '100'); background.setAttribute('height', '100');
      background.setAttribute('fill', 'white');
      mask.append(background);
      laterErasures.forEach((operation) => {
        const eraser = makeInkPath({ ...operation, color: 'black' });
        eraser.removeAttribute('mask');
        eraser.style.filter = 'none';
        eraser.setAttribute('stroke-linecap', 'round');
        eraser.setAttribute('stroke-linejoin', 'round');
        mask.append(eraser);
      });
      defs.append(mask);
    }
    layer.append(makeInkPath(stroke, { mask: maskId }));
  });
}

function createCakeInkLayer(surface) {
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.classList.add('cake-ink-layer');
  layer.setAttribute('viewBox', '0 0 100 100');
  layer.setAttribute('preserveAspectRatio', 'none');
  layer.dataset.surface = 'top';
  renderCakeInkLayer(layer);
  surface.append(layer);
  return layer;
}

function pointsForWallFace(points, faceIndex, faceWidth, tierHeight) {
  const center = points.reduce((total, point) => total + point.x, 0) / points.length;
  const faceCenter = (faceIndex + .5) * 100;
  const wrap = Math.round((faceCenter - center) / 6400) * 6400;
  return points.map((point) => ({
    x: ((point.x + wrap) / 100 - faceIndex) * faceWidth,
    y: (point.y / 100) * tierHeight,
  }));
}

function renderCakeWallInk(tier, tierName) {
  const strokes = state.ink.filter((stroke) => stroke.surface === 'side' && stroke.tier === tierName);
  tier.querySelectorAll('.tier-wall-face').forEach((face) => {
    face.querySelector('.cake-ink-wall-face')?.remove();
    if (!strokes.length) return;
    const faceIndex = Number(face.dataset.faceIndex);
    const faceWidth = Number.parseFloat(face.style.getPropertyValue('--face-width'));
    const tierHeight = Number.parseFloat(tier.style.height);
    const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    layer.classList.add('cake-ink-wall-face');
    layer.setAttribute('viewBox', `0 0 ${faceWidth} ${tierHeight}`);
    layer.setAttribute('preserveAspectRatio', 'none');
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    layer.append(defs);

    strokes.forEach((stroke, index) => {
      if (stroke.tool === 'eraser') return;
      const wallStroke = { ...stroke, points: pointsForWallFace(stroke.points, faceIndex, faceWidth, tierHeight) };
      const laterErasures = strokes.slice(index + 1).filter((operation) => operation.tool === 'eraser');
      let maskId = '';
      if (laterErasures.length) {
        maskId = `wall-ink-mask-${createInstanceId()}`;
        const mask = document.createElementNS('http://www.w3.org/2000/svg', 'mask');
        mask.id = maskId;
        mask.setAttribute('maskUnits', 'userSpaceOnUse');
        mask.setAttribute('maskContentUnits', 'userSpaceOnUse');
        mask.setAttribute('mask-type', 'luminance');
        mask.setAttribute('x', '0'); mask.setAttribute('y', '0');
        mask.setAttribute('width', String(faceWidth)); mask.setAttribute('height', String(tierHeight));
        const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        background.setAttribute('width', String(faceWidth));
        background.setAttribute('height', String(tierHeight));
        background.setAttribute('fill', 'white');
        mask.append(background);
        laterErasures.forEach((operation) => {
          const eraser = makeInkPath({
            ...operation,
            points: pointsForWallFace(operation.points, faceIndex, faceWidth, tierHeight),
            color: 'black',
          });
          eraser.style.filter = 'none';
          eraser.setAttribute('stroke-linecap', 'round');
          eraser.setAttribute('stroke-linejoin', 'round');
          mask.append(eraser);
        });
        defs.append(mask);
      }
      layer.append(makeInkPath(wallStroke, { mask: maskId }));
    });
    face.append(layer);
  });
}

function pointOnCakeTop(surface, event) {
  const rect = surface.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  let x = ((event.clientX - rect.left) / rect.width) * 100;
  let y = ((event.clientY - rect.top) / rect.height) * 100;
  const dx = x - 50;
  const dy = y - 50;
  const distance = Math.hypot(dx, dy);
  if (distance > 48) {
    x = 50 + (dx / distance) * 48;
    y = 50 + (dy / distance) * 48;
  }
  return { x, y };
}

function pointOnCakeWall(face, event) {
  const rect = face.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const faceIndex = Number(face.dataset.faceIndex);
  return {
    x: faceIndex * 100 + Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * 100,
    y: Math.max(2, Math.min(98, ((event.clientY - rect.top) / rect.height) * 100)),
  };
}

function renderInkControls() {
  const toggle = $('#toggle-cake-pen');
  if (!toggle) return;
  const eraser = $('#toggle-cake-eraser');
  toggle.classList.toggle('active', drawingMode && drawingTool === 'pen');
  toggle.setAttribute('aria-pressed', String(drawingMode && drawingTool === 'pen'));
  eraser.classList.toggle('active', drawingMode && drawingTool === 'eraser');
  eraser.setAttribute('aria-pressed', String(drawingMode && drawingTool === 'eraser'));
  ['top', 'side'].forEach((surface) => {
    const button = $(`#ink-surface-${surface}`);
    button.classList.toggle('selected', inkSurface === surface);
    button.setAttribute('aria-pressed', String(inkSurface === surface));
  });
  $('#ink-color').value = state.inkColor;
  $('#ink-width').value = String(state.inkWidth);
  $('#ink-width-value').value = String(state.inkWidth);
  $('#ink-width-value').textContent = String(state.inkWidth);
  $('#undo-cake-ink').disabled = state.ink.length === 0;
  $('#clear-cake-ink').disabled = state.ink.length === 0;
}

function renderColorChoices() {
  const container = $('#decor-colors');
  container.replaceChildren(...decorColors.map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `color-choice${state.decorColor === item.id ? ' selected' : ''}`;
    button.style.backgroundColor = item.color;
    button.title = item.label;
    button.setAttribute('aria-label', item.label);
    button.setAttribute('aria-pressed', String(state.decorColor === item.id));
    button.addEventListener('click', () => {
      state.decorColor = item.id;
      state.decorations = state.decorations.map((piece) => piece.id === 'candle' ? piece : ({ ...piece, color: item.color }));
      renderColorChoices();
      renderCake();
    });
    return button;
  }));
}

function findPlacedItem(uid) {
  const topping = state.toppings.find((piece) => piece.uid === uid);
  if (topping) return { piece: topping, kind: 'topping' };
  const decoration = state.decorations.find((piece) => piece.uid === uid);
  return decoration ? { piece: decoration, kind: 'decoration' } : null;
}

function renderPlacedItems() {
  const panel = $('#placed-items-panel');
  if (!panel) return;
  const list = $('#placed-items-list');
  const items = allPlacedItems();
  $('#placed-count').textContent = String(items.length);
  if (!items.some((piece) => piece.uid === selectedItemId)) selectedItemId = items.at(-1)?.uid || null;
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'placed-items-empty';
    empty.textContent = '素材を選ぶと、ここに並びます。';
    list.append(empty);
  } else {
    items.forEach((piece, index) => {
      const definition = itemDefinition(piece);
      const row = document.createElement('div');
      row.className = `placed-item-row${piece.uid === selectedItemId ? ' selected' : ''}`;
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'placed-item-select';
      select.setAttribute('aria-pressed', String(piece.uid === selectedItemId));
      const icon = document.createElement('span');
      icon.className = 'placed-item-icon';
      icon.textContent = definition?.icon || '✿';
      const name = document.createElement('span');
      name.textContent = `${labelForItem(piece)} ${index + 1}`;
      select.append(icon, name);
      select.addEventListener('click', () => selectPlacedItem(piece.uid));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'placed-item-remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `${labelForItem(piece)}を削除`);
      remove.addEventListener('click', () => removePlacedItem(piece.uid));
      row.append(select, remove);
      list.append(row);
    });
  }

  const selected = findPlacedItem(selectedItemId);
  const controls = $('#selected-item-controls');
  controls.hidden = !selected;
  if (selected) {
    const definition = itemDefinition({ ...selected.piece, kind: selected.kind });
    $('#selected-item-name').textContent = `${definition?.icon || ''} ${labelForItem({ ...selected.piece, kind: selected.kind })}`;
    $('#item-size').value = String(Math.round(selected.piece.size * 100));
    $('#item-rotation').value = String(selected.piece.rotation);
    $('#item-tilt').value = String(selected.piece.rotationY || 0);
    $('#item-lift').value = String(selected.piece.lift || 0);
    $('#item-surface').value = selected.piece.surface || 'top';
    const candleColorField = $('#selected-candle-color-field');
    const isCandle = selected.kind === 'decoration' && selected.piece.id === 'candle';
    candleColorField.hidden = !isCandle;
    if (isCandle) $('#selected-candle-color').value = selected.piece.color || state.candleColor;
  }
}

function selectPlacedItem(uid) {
  selectedItemId = uid;
  document.querySelectorAll('.cake-item').forEach((element) => {
    const selected = element.dataset.uid === uid;
    element.classList.toggle('is-selected', selected);
    element.setAttribute('aria-pressed', String(selected));
  });
  renderPlacedItems();
}

function removePlacedItem(uid) {
  state.toppings = state.toppings.filter((piece) => piece.uid !== uid);
  state.decorations = state.decorations.filter((piece) => piece.uid !== uid);
  selectedItemId = null;
  renderToggles('decoration-choices', candleOptions, state.decorations, addChoice('decorations'));
  renderCake();
}

function setItemAppearance(element, piece) {
  element.classList.toggle('on-side', piece.surface === 'side');
  element.classList.toggle('on-top', piece.surface !== 'side');
  element.style.left = piece.surface === 'side' ? '50%' : `${piece.x}%`;
  element.style.top = `${piece.y}%`;
  element.style.setProperty('--item-size', piece.size);
  element.style.setProperty('--item-rotation', `${piece.rotation}deg`);
  element.style.setProperty('--item-rotation-x', `${piece.rotationX || 0}deg`);
  element.style.setProperty('--item-rotation-y', `${piece.rotationY || 0}deg`);
  element.style.setProperty('--item-lift', `${piece.lift || 0}px`);
  element.style.setProperty('--side-angle', `${(piece.x / 100) * 360 - 180}deg`);
  if (piece.kind === 'decoration' || state.decorations.some((item) => item.uid === piece.uid)) {
    element.style.setProperty('--decor-color', piece.color || byId(decorColors, state.decorColor).color);
  }
  element.classList.toggle('is-selected', piece.uid === selectedItemId);
}

function addPart(parent, className, text = '') {
  const part = document.createElement('i');
  part.className = className;
  if (text) part.textContent = text;
  parent.append(part);
  return part;
}

function makeSphereGeometry(model, radius = 13, slices = 8, sides = 12) {
  const center = 22;
  const sliceHeight = (radius * 2) / slices;
  for (let slice = 0; slice < slices; slice += 1) {
    const y = -radius + sliceHeight * (slice + .5);
    const edgeRadius = Math.sqrt(Math.max(0, radius * radius - y * y));
    const segmentWidth = (Math.PI * 2 * edgeRadius) / sides + .4;
    for (let side = 0; side < sides; side += 1) {
      const angle = (360 * side) / sides;
      const facet = addPart(model, 'sphere-facet');
      facet.style.left = `${center - segmentWidth / 2}px`;
      facet.style.top = `${center + y - sliceHeight / 2}px`;
      facet.style.width = `${segmentWidth}px`;
      facet.style.height = `${sliceHeight + .15}px`;
      facet.style.setProperty('--sphere-angle', `${angle}deg`);
      facet.style.setProperty('--sphere-radius', `${edgeRadius}px`);
      facet.style.setProperty('--sphere-light', (.78 + Math.max(0, Math.cos((angle * Math.PI) / 180)) * .22).toFixed(2));
    }
    for (const [end, rotation] of [['top', '90deg'], ['bottom', '-90deg']]) {
      const edgeY = y + (end === 'top' ? -sliceHeight / 2 : sliceHeight / 2);
      const capDiameter = 2 * Math.sqrt(Math.max(0, radius * radius - edgeY * edgeY));
      const cap = addPart(model, `sphere-cap sphere-cap-${end}`);
      cap.style.left = `${center - capDiameter / 2}px`;
      cap.style.top = `${center + edgeY - capDiameter / 2}px`;
      cap.style.width = `${capDiameter}px`;
      cap.style.height = `${capDiameter}px`;
      cap.style.setProperty('--cap-rotation', rotation);
    }
  }
}

function makeFruitModel(id, model) {
  model.classList.add(`model-${id}`);
  if (id === 'strawberry') {
    for (let depth = 1; depth <= 5; depth += 1) addPart(model, `strawberry-depth depth-${depth}`);
    addPart(model, 'model-body');
    const seedPoints = [[33,26],[52,20],[69,30],[24,43],[43,39],[62,46],[34,57],[53,61],[71,57],[43,77],[59,75]];
    seedPoints.forEach(([x,y]) => {
      ['seed-front', 'seed-back'].forEach((side) => {
        const seed = addPart(model, `fruit-seed ${side}`);
        seed.style.left = `${x}%`; seed.style.top = `${y}%`;
      });
    });
    for (let leaf = 0; leaf < 5; leaf += 1) addPart(model, `fruit-leaf leaf-${leaf + 1}`);
  } else if (id === 'blueberry' || id === 'truffle') {
    makeSphereGeometry(model, id === 'blueberry' ? 13 : 12);
    if (id === 'blueberry') {
      for (let petal = 0; petal < 5; petal += 1) addPart(model, `blueberry-calyx calyx-${petal + 1}`);
      addPart(model, 'blueberry-dimple');
    }
  } else if (id === 'raspberry') {
    [[4,4,0],[15,2,0],[26,4,0],[0,14,0],[11,13,1],[22,14,0],[5,24,0],[16,25,0]].forEach(([x,y]) => {
      const drupe = addPart(model, 'raspberry-drupe');
      drupe.style.left = `${x + 2}px`; drupe.style.top = `${y + 3}px`;
      if (y === 25) drupe.classList.add('narrow-drupe');
    });
  } else if (id === 'kiwi') {
    model.classList.add('cut-fruit');
    const cylinder = addPart(model, 'fruit-cylinder');
    for (let side = 0; side < 32; side += 1) {
      const face = addPart(cylinder, 'fruit-cylinder-side');
      face.style.setProperty('--slice-angle', `${(360 * side) / 32}deg`);
    }
    addPart(cylinder, 'fruit-cylinder-cap fruit-cylinder-top');
    addPart(cylinder, 'fruit-cylinder-cap fruit-cylinder-bottom');
    const flesh = addPart(model, 'fruit-flesh');
    for (let seed = 0; seed < 12; seed += 1) {
      const angle = (Math.PI * 2 * seed) / 12;
      const dot = addPart(flesh, 'kiwi-seed');
      dot.style.left = `${50 + Math.cos(angle) * 31}%`;
      dot.style.top = `${50 + Math.sin(angle) * 31}%`;
    }
    addPart(flesh, 'fruit-core');
  } else if (id === 'orange') {
    makeSphereGeometry(model, 13, 8, 16);
    addPart(model, 'mandarin-stem');
    for (let leaf = 0; leaf < 5; leaf += 1) addPart(model, `mandarin-leaf mandarin-leaf-${leaf + 1}`);
  } else if (id === 'pineapple') {
    makeSphereGeometry(model, 12, 8, 16);
    [[15,16],[22,13],[29,16],[12,22],[19,21],[26,22],[33,22],[15,28],[22,30],[29,28]].forEach(([x,y]) => {
      const eye = addPart(model, 'pineapple-eye');
      eye.style.left = `${x}px`;
      eye.style.top = `${y}px`;
    });
    for (let leaf = 0; leaf < 5; leaf += 1) addPart(model, `pineapple-leaf pineapple-leaf-${leaf + 1}`);
  } else if (id === 'grape') {
    [[8,8],[20,4],[1,18],[14,16],[26,18],[8,29],[21,30]].forEach(([x,y], index) => {
      const grape = addPart(model, 'grape-berry');
      grape.style.left = `${x}px`; grape.style.top = `${y}px`;
      grape.style.setProperty('--grape-depth', `${index % 3}px`);
    });
  } else if (id === 'cherry') {
    makeSphereGeometry(model, 13);
    addPart(model, 'cherry-stem');
    addPart(model, 'cherry-leaf');
  } else if (id === 'peach') {
    makeSphereGeometry(model, 14, 9, 14);
    addPart(model, 'peach-seam');
  } else if (id === 'macaron') {
    addPart(model, 'macaron-shell macaron-top');
    addPart(model, 'macaron-filling');
    addPart(model, 'macaron-shell macaron-bottom');
  } else if (id === 'cookie' || id === 'chocolate') {
    addPart(model, 'model-body');
    if (id === 'cookie') {
      for (let chip = 0; chip < 7; chip += 1) addPart(model, `cookie-chip chip-${chip + 1}`);
    } else {
      for (let groove = 0; groove < 3; groove += 1) addPart(model, `chocolate-groove groove-${groove + 1}`);
    }
  } else if (id === 'donut') {
    addPart(model, 'donut-body');
    addPart(model, 'donut-hole');
    for (let sprinkle = 0; sprinkle < 7; sprinkle += 1) addPart(model, `donut-sprinkle sprinkle-${sprinkle + 1}`);
  }
}

function makeDecorationModel(id, model, piece) {
  model.classList.add(`model-${id}`);
  if (id === 'pearl') addPart(model, 'model-body');
  if (id === 'candle') {
    addPart(model, 'candle-body'); addPart(model, 'candle-wick'); addPart(model, 'candle-flame');
  }
  if (id === 'plaque') {
    addPart(model, 'plaque-body');
    const text = addPart(model, 'plaque-text', 'Happy');
    text.style.color = piece.color || '#d7ad62';
  }
  if (id === 'heart' || id === 'star') addPart(model, `solid-emblem ${id}-emblem`);
  if (id === 'sparkle') addPart(model, 'solid-emblem sparkle-emblem');
  if (id === 'flower' || id === 'cream-flower') {
    for (let petal = 0; petal < 8; petal += 1) addPart(model, `flower-petal petal-${petal + 1}${id === 'cream-flower' ? ' cream-petal' : ''}`);
    addPart(model, 'flower-center');
  }
  if (id === 'ribbon') {
    addPart(model, 'bow-loop bow-left'); addPart(model, 'bow-loop bow-right');
    addPart(model, 'bow-knot'); addPart(model, 'bow-tail tail-left'); addPart(model, 'bow-tail tail-right');
  }
  if (id === 'sprinkles') {
    for (let sprinkle = 0; sprinkle < 9; sprinkle += 1) addPart(model, `solid-sprinkle sprinkle-${sprinkle + 1}`);
  }
}

function makeCakeItem(piece, animate = false) {
  const definition = itemDefinition(piece);
  if (!definition) return null;
  const element = document.createElement('span');
  element.className = `cake-item ${piece.kind === 'decoration' ? 'decor-piece' : 'topping-piece'}${animate ? ' falling-in' : ''}`;
  element.dataset.uid = piece.uid;
  element.dataset.itemId = piece.id;
  element.setAttribute('role', 'button');
  element.setAttribute('tabindex', '0');
  element.setAttribute('aria-label', `${labelForItem(piece)}を移動`);
  element.setAttribute('aria-pressed', String(piece.uid === selectedItemId));
  const model = document.createElement('span');
  model.className = `cake-model ${piece.kind === 'decoration' ? 'decoration-model' : 'fruit-model'}`;
  model.setAttribute('aria-hidden', 'true');
  if (piece.kind === 'decoration') makeDecorationModel(piece.id, model, piece);
  else makeFruitModel(piece.id, model);
  element.append(model);
  setItemAppearance(element, piece);
  return element;
}

const tierDimensions = {
  'tier-three': { diameter: 142, height: 57 },
  'tier-two': { diameter: 194, height: 68 },
  'tier-one': { diameter: 248, height: 79 },
};

function createTierWall(tier, diameter) {
  const wall = document.createElement('div');
  wall.className = 'tier-wall';
  const sides = 64;
  const faceWidth = (2 * Math.PI * diameter / sides) + .6;
  for (let side = 0; side < sides; side += 1) {
    const face = document.createElement('span');
    const angle = (360 * side) / sides;
    const brightness = .88 + Math.max(0, Math.cos((angle * Math.PI) / 180)) * .12;
    face.className = 'tier-wall-face';
    face.dataset.faceIndex = String(side);
    face.style.setProperty('--face-angle', `${angle}deg`);
    face.style.setProperty('--face-radius', `${diameter / 2}px`);
    face.style.setProperty('--face-width', `${faceWidth}px`);
    face.style.setProperty('--face-light', brightness.toFixed(3));
    wall.appendChild(face);
  }
  tier.appendChild(wall);
  return wall;
}

function createCreamRosettes(surface, diameter) {
  const count = Math.max(8, Math.round(diameter / 18));
  for (let index = 0; index < count; index += 1) {
    const angle = (Math.PI * 2 * index) / count;
    const rosette = document.createElement('span');
    rosette.className = 'cream-rosette';
    rosette.style.left = `${50 + Math.cos(angle) * 36}%`;
    rosette.style.top = `${50 + Math.sin(angle) * 36}%`;
    for (let petal = 0; petal < 7; petal += 1) {
      const lobe = document.createElement('i');
      lobe.className = `cream-piping-lobe lobe-${petal + 1}`;
      rosette.append(lobe);
    }
    const tip = document.createElement('i');
    tip.className = 'cream-piping-tip';
    rosette.append(tip);
    surface.append(rosette);
  }
}

function createTierSurface(className, diameter, y) {
  const surface = document.createElement('div');
  surface.className = `tier-surface ${className}`;
  surface.style.width = `${diameter}px`;
  surface.style.height = `${diameter}px`;
  surface.style.left = '0';
  surface.style.top = `${y}px`;
  surface.style.transform = className.includes('tier-bottom') ? 'rotateX(-90deg)' : 'rotateX(90deg)';
  return surface;
}

function createCakeStack(cakeStack, { drop = false, animateUid = '', animateType = '' } = {}) {
  cakeStack.replaceChildren();
  cakeStack.classList.remove('drop-in');
  cakeStack.classList.toggle('one-tier', state.tiers === 1);
  cakeStack.classList.toggle('empty-cake', !state.sponge);
  if (!state.sponge) return;

  const sponge = byId(sponges, state.sponge) || sponges[0];
  const cream = byId(creams, state.cream);
  const tierClasses = state.tiers === 3 ? ['tier-three', 'tier-two', 'tier-one'] : state.tiers === 2 ? ['tier-two', 'tier-one'] : ['tier-one'];

  tierClasses.forEach((tierClass, index) => {
    const tier = document.createElement('div');
    tier.className = `cake-tier ${tierClass} ${cream ? state.creamStyle : ''} ${cream ? 'with-cream' : 'sponge-only'}`;
    const dimensions = { ...tierDimensions[tierClass] };
    if (tierClass === 'tier-one' && state.tiers === 1) dimensions.height = 108;
    tier.style.width = `${dimensions.diameter}px`;
    tier.style.height = `${dimensions.height}px`;
    tier.style.setProperty('--tier-diameter', `${dimensions.diameter}px`);
    tier.style.setProperty('--tier-height', `${dimensions.height}px`);
    tier.style.setProperty('--sponge', sponge.color);
    tier.style.setProperty('--frost', cream ? cream.color : sponge.color);
    createTierWall(tier, dimensions.diameter);
    const topSurface = createTierSurface(`tier-top${animateType === 'cream' ? ' cream-falling' : ''}`, dimensions.diameter, -dimensions.diameter / 2);
    if (animateType === 'cream') topSurface.style.animationDelay = `${index * 90}ms`;
    if (cream && state.creamStyle === 'pipette') createCreamRosettes(topSurface, dimensions.diameter);
    tier.append(topSurface);
    tier.append(createTierSurface('tier-bottom', dimensions.diameter, dimensions.height - dimensions.diameter / 2));

    const topperArea = tier.querySelector('.tier-top');
    topperArea.classList.add('tier-toppers');
    const wall = tier.querySelector('.tier-wall');
    if (index === 0) createCakeInkLayer(topperArea);
    renderCakeWallInk(tier, tierClass);
    allPlacedItems().forEach((piece) => {
      const targetTierIndex = piece.surface === 'side' ? tierClasses.length - 1 : 0;
      if (index !== targetTierIndex) return;
      const element = makeCakeItem(piece, animateUid === piece.uid);
      if (!element) return;
      (piece.surface === 'side' ? wall : topperArea).append(element);
    });
    cakeStack.append(tier);
  });
  if (drop) {
    cakeStack.classList.add('drop-in');
  }
}

function renderCake(animation = {}) {
  const cakeStack = $('#cake-stack');
  createCakeStack(cakeStack, animation);
  renderPlacedItems();
  const sponge = byId(sponges, state.sponge);
  const cream = byId(creams, state.cream);
  $('#scene-empty').hidden = Boolean(sponge);
  $('#sponge-summary').textContent = sponge ? sponge.flavor : '未選択';
  $('#cream-summary').textContent = cream ? cream.fullName : '未選択';
  $('.sponge-dot').style.setProperty('--dot-color', sponge ? sponge.color : '#f3ebe7');
  $('.cream-dot').style.setProperty('--dot-color', cream ? cream.color : '#f3ebe7');
  $('#preview-name').textContent = state.name.trim() || 'あなただけのケーキ';
}

function renderWorkflow() {
  if (currentStage !== 2) drawingMode = false;
  document.querySelectorAll('.stage-section').forEach((section) => {
    section.hidden = Number(section.dataset.stage) !== currentStage;
  });
  $('#workflow-step').textContent = `STEP ${currentStage + 1} / 4`;
  $('#progress-value').style.width = `${((currentStage + 1) / 4) * 100}%`;
  $('#step-back').hidden = currentStage === 0;
  $('#step-next').hidden = currentStage === 3;
  $('#finish-cake').hidden = currentStage !== 3;
  const placedItemsPanel = $('#placed-items-panel');
  if (placedItemsPanel) placedItemsPanel.hidden = currentStage < 2;
  $('#cake-scene').classList.toggle('is-writing', currentStage === 2 && drawingMode);
  $('#cake-scene').classList.toggle('is-writing-side', currentStage === 2 && drawingMode && inkSurface === 'side');
  $('#candle-color').value = state.candleColor;
  renderInkControls();
  const canContinue = currentStage !== 0 || Boolean(state.sponge);
  const canFinishStage = currentStage !== 1 || Boolean(state.cream);
  $('#step-next').disabled = !(canContinue && canFinishStage);
  $('#step-next').textContent = currentStage === 0 && !state.sponge ? 'スポンジを選んでね'
    : currentStage === 1 && !state.cream ? 'クリームを選んでね'
      : ['クリームへ進む', 'フルーツを選ぶ', '飾りつけへ進む'][currentStage];
}

function readShop() {
  try {
    const value = JSON.parse(localStorage.getItem('atelier-sucre-shop') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function renderShop() {
  const shelf = $('#shop-shelf');
  const cakes = readShop();
  $('#shop-count').textContent = `${cakes.length} cake${cakes.length === 1 ? '' : 's'}`;
  $('#cake-number').textContent = String(cakes.length + 1).padStart(3, '0');
  if (!cakes.length) {
    shelf.innerHTML = '<div class="empty-shop"><span>🍰</span><p>まだケーキはありません。<br>お気に入りのケーキをお店に並べてみよう！</p></div>';
    return;
  }
  shelf.replaceChildren(...cakes.slice().reverse().map((cake) => {
    const sponge = byId(sponges, cake.sponge) || sponges[0];
    const cream = byId(creams, cake.cream) || creams[0];
    const card = document.createElement('article');
    card.className = 'shelf-card';
    card.innerHTML = '<div class="shelf-cake"><div class="cake-mini"></div></div><div class="shelf-info"><strong></strong><span></span></div>';
    card.querySelector('.cake-mini').style.setProperty('--mini-sponge', sponge.color);
    card.querySelector('.cake-mini').style.setProperty('--mini-frost', cream.color);
    card.querySelector('strong').textContent = cake.name || 'あなただけのケーキ';
    card.querySelector('.shelf-info span').textContent = `${sponge.name}スポンジ · ${cream.name}クリーム`;
    return card;
  }));
}

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function initialize() {
  renderChoiceCards('sponge-choices', sponges, 'sponge', state.sponge);
  renderChoiceCards('cream-choices', creams, 'cream', state.cream);
  renderSegments('tier-choices', [
    { id: 1, name: '1段' }, { id: 2, name: '2段' }, { id: 3, name: '3段' },
  ], 'tiers');
  renderToggles('decoration-choices', candleOptions, state.decorations, addChoice('decorations'));
  renderCake();
  renderWorkflow();
  renderShop();
}

function bindEvents() {
  $('#cream-style').addEventListener('change', (event) => { state.creamStyle = event.target.value; renderCake(); });
  $('#decor-position').addEventListener('change', (event) => { state.decorPosition = event.target.value; });
  $('#toggle-cake-pen').addEventListener('click', () => {
    const wasActive = drawingMode && drawingTool === 'pen';
    drawingMode = !wasActive;
    drawingTool = 'pen';
    renderWorkflow();
  });
  $('#toggle-cake-eraser').addEventListener('click', () => {
    const wasActive = drawingMode && drawingTool === 'eraser';
    drawingMode = !wasActive;
    drawingTool = 'eraser';
    renderWorkflow();
  });
  $('#ink-surface-top').addEventListener('click', () => {
    inkSurface = 'top';
    state.inkSurface = inkSurface;
    renderWorkflow();
  });
  $('#ink-surface-side').addEventListener('click', () => {
    inkSurface = 'side';
    state.inkSurface = inkSurface;
    renderWorkflow();
  });
  $('#ink-color').addEventListener('input', (event) => { state.inkColor = event.target.value; });
  $('#ink-width').addEventListener('input', (event) => {
    state.inkWidth = Number(event.target.value);
    $('#ink-width-value').value = String(state.inkWidth);
    $('#ink-width-value').textContent = String(state.inkWidth);
  });
  $('#undo-cake-ink').addEventListener('click', () => {
    state.ink.pop();
    renderCake();
    renderInkControls();
  });
  $('#clear-cake-ink').addEventListener('click', () => {
    state.ink = [];
    renderCake();
    renderInkControls();
  });
  $('#candle-color').addEventListener('input', (event) => {
    state.candleColor = event.target.value;
    state.candleColorCustom = true;
    state.decorations = state.decorations.map((piece) => piece.id === 'candle' ? ({ ...piece, color: state.candleColor }) : piece);
    renderCake();
  });
  $('#selected-candle-color').addEventListener('input', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected || selected.kind !== 'decoration' || selected.piece.id !== 'candle') return;
    selected.piece.color = event.target.value;
    const element = document.querySelector(`.cake-item[data-uid="${CSS.escape(selectedItemId)}"]`);
    if (element) setItemAppearance(element, { ...selected.piece, kind: selected.kind });
  });
  $('#item-size').addEventListener('input', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected) return;
    selected.piece.size = Number(event.target.value) / 100;
    const element = document.querySelector(`.cake-item[data-uid="${CSS.escape(selectedItemId)}"]`);
    if (element) setItemAppearance(element, { ...selected.piece, kind: selected.kind });
  });
  $('#item-rotation').addEventListener('input', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected) return;
    selected.piece.rotation = Number(event.target.value);
    const element = document.querySelector(`.cake-item[data-uid="${CSS.escape(selectedItemId)}"]`);
    if (element) setItemAppearance(element, { ...selected.piece, kind: selected.kind });
  });
  $('#item-tilt').addEventListener('input', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected) return;
    selected.piece.rotationY = Number(event.target.value);
    const element = document.querySelector(`.cake-item[data-uid="${CSS.escape(selectedItemId)}"]`);
    if (element) setItemAppearance(element, { ...selected.piece, kind: selected.kind });
  });
  $('#item-lift').addEventListener('input', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected) return;
    selected.piece.lift = Number(event.target.value);
    const element = document.querySelector(`.cake-item[data-uid="${CSS.escape(selectedItemId)}"]`);
    if (element) setItemAppearance(element, { ...selected.piece, kind: selected.kind });
  });
  $('#item-surface').addEventListener('change', (event) => {
    const selected = findPlacedItem(selectedItemId);
    if (!selected) return;
    const nextSurface = event.target.value === 'side' ? 'side' : 'top';
    if (nextSurface !== selected.piece.surface) {
      if (nextSurface === 'side') {
        const angle = Math.atan2(selected.piece.y - 50, selected.piece.x - 50);
        selected.piece.x = ((angle * 180 / Math.PI + 180) / 360) * 100;
        selected.piece.y = 55;
      } else {
        const angle = (selected.piece.x / 100) * Math.PI * 2 - Math.PI;
        selected.piece.x = 50 + Math.cos(angle) * 24;
        selected.piece.y = 50 + Math.sin(angle) * 24;
      }
      selected.piece.surface = nextSurface;
    }
    renderCake();
  });
  $('#delete-selected-item').addEventListener('click', () => {
    if (selectedItemId) removePlacedItem(selectedItemId);
  });
  $('#cake-name').addEventListener('input', (event) => {
    state.name = event.target.value;
    $('#preview-name').textContent = state.name.trim() || 'あなただけのケーキ';
  });
  $('#step-back').addEventListener('click', () => { currentStage = Math.max(0, currentStage - 1); renderWorkflow(); });
  $('#step-next').addEventListener('click', () => {
    if (currentStage === 0 && !state.sponge) return;
    if (currentStage === 1 && !state.cream) return;
    currentStage = Math.min(3, currentStage + 1);
    renderWorkflow();
  });
  $('#finish-cake').addEventListener('click', () => {
    if (!state.sponge || !state.cream) return;
    const completedCake = { ...state, name: state.name.trim() || 'あなただけのケーキ', toppings: [...state.toppings], decorations: [...state.decorations] };
    try {
      sessionStorage.setItem('atelier-sucre-current-cake', JSON.stringify(completedCake));
      window.location.href = '/finish.html';
    } catch {
      showToast('完成画面へ移動できませんでした。もう一度お試しください。');
    }
  });
  $('#reset-button').addEventListener('click', () => {
    Object.assign(state, structuredClone(defaults));
    inkSurface = state.inkSurface;
    selectedItemId = null;
    currentStage = 0;
    previewRotation = 0;
    $('#cake-spin').style.setProperty('--scene-yaw', '0deg');
    $('#cake-name').value = state.name;
    $('#cream-style').value = state.creamStyle;
    $('#decor-position').value = state.decorPosition;
    initialize();
    showToast('ケーキを最初のデザインに戻しました');
  });
}

function bindCakeEditing() {
  const scene = $('#cake-scene');
  scene.addEventListener('pointerdown', (event) => {
    if (currentStage === 2 && drawingMode) {
      let surface;
      let point;
      let sideTier;
      let strokeContext = {};
      if (inkSurface === 'top') {
        surface = event.target.closest('.tier-top.tier-toppers');
        if (!surface) return;
        point = pointOnCakeTop(surface, event);
        strokeContext = { surface: 'top' };
      } else {
        const wallFace = event.target.closest('.tier-wall-face');
        const tier = wallFace?.closest('.cake-tier');
        if (!tier) return;
        const tierName = ['tier-three', 'tier-two', 'tier-one'].find((name) => tier.classList.contains(name));
        if (!tierName) return;
        sideTier = tier;
        point = pointOnCakeWall(wallFace, event);
        strokeContext = { surface: 'side', tier: tierName };
      }
      if (!point) return;
      event.preventDefault();
      const stroke = {
        points: [point],
        color: state.inkColor,
        width: state.inkWidth,
        tool: drawingTool,
        ...strokeContext,
      };
      state.ink.push(stroke);
      if (inkSurface === 'top') {
        const layer = surface.querySelector('.cake-ink-layer');
        if (!layer) return;
        renderCakeInkLayer(layer);
        activeInkStroke = { stroke, layer, surface };
      } else {
        renderCakeWallInk(sideTier, stroke.tier);
        activeInkStroke = { stroke, tier: sideTier };
      }
      scene.setPointerCapture?.(event.pointerId);
      return;
    }
    const element = event.target.closest('.cake-item');
    if (element) {
      event.preventDefault();
      scene.dataset.spinYaw = String(previewRotation * Math.PI / 180);
      selectPlacedItem(element.dataset.uid);
      draggedItemId = element.dataset.uid;
      scene.classList.add('is-editing');
      scene.setPointerCapture?.(event.pointerId);
      return;
    }
    if (event.target.closest('.cake-stand, .scene-empty')) return;
    event.preventDefault();
    rotatingScene = true;
    rotationStartX = event.clientX;
    rotationStartAngle = previewRotation;
    scene.classList.add('is-rotating');
    scene.setPointerCapture?.(event.pointerId);
  });
  scene.addEventListener('pointermove', (event) => {
    if (activeInkStroke) {
      let point;
      if (activeInkStroke.stroke.surface === 'side') {
        const face = document.elementFromPoint(event.clientX, event.clientY)?.closest('.tier-wall-face');
        if (!face || face.closest('.cake-tier') !== activeInkStroke.tier) return;
        point = pointOnCakeWall(face, event);
      } else {
        point = pointOnCakeTop(activeInkStroke.surface, event);
      }
      if (!point) return;
      const previous = activeInkStroke.stroke.points.at(-1);
      if (activeInkStroke.stroke.surface === 'side') {
        while (point.x - previous.x > 3200) point.x -= 6400;
        while (point.x - previous.x < -3200) point.x += 6400;
      }
      if (Math.hypot(point.x - previous.x, point.y - previous.y) < .25) return;
      activeInkStroke.stroke.points.push(point);
      if (activeInkStroke.stroke.surface === 'side') renderCakeWallInk(activeInkStroke.tier, activeInkStroke.stroke.tier);
      else renderCakeInkLayer(activeInkStroke.layer);
      return;
    }
    if (rotatingScene) {
      previewRotation = rotationStartAngle + (event.clientX - rotationStartX) * .8;
      scene.querySelector('.cake-spin').style.setProperty('--scene-yaw', `${previewRotation}deg`);
      return;
    }
    if (!draggedItemId) return;
    const selected = findPlacedItem(draggedItemId);
    if (!selected) return;
    const itemElement = scene.querySelector(`.cake-item[data-uid="${CSS.escape(draggedItemId)}"]`);
    const surface = itemElement?.parentElement;
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const yaw = Number(scene.dataset.spinYaw) || 0;
    if (selected.piece.surface === 'side') {
      const stackRect = scene.querySelector('.cake-stack').getBoundingClientRect();
      const dx = event.clientX - (stackRect.left + stackRect.width / 2);
      const dz = (event.clientY - (stackRect.top + stackRect.height / 2)) / Math.max(.35, Math.cos(yaw));
      let angle = Math.atan2(dx, dz) - yaw;
      angle = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      selected.piece.x = (angle / (Math.PI * 2)) * 100;
      selected.piece.y = Math.max(8, Math.min(92, ((event.clientY - rect.top) / rect.height) * 100));
      if (itemElement) setItemAppearance(itemElement, { ...selected.piece, kind: selected.kind });
      return;
    }
    let nx = ((event.clientX - rect.left) / rect.width - .5) * 2;
    let ny = ((event.clientY - rect.top) / rect.height - .5) * 2;
    const worldX = nx;
    const worldZ = ny;
    nx = Math.cos(yaw) * worldX - Math.sin(yaw) * worldZ;
    ny = Math.sin(yaw) * worldX + Math.cos(yaw) * worldZ;
    const distance = Math.hypot(nx, ny);
    if (distance > .88) {
      nx = (nx / distance) * .88;
      ny = (ny / distance) * .88;
    }
    selected.piece.x = 50 + nx * 48;
    selected.piece.y = 50 + ny * 48;
    if (itemElement) setItemAppearance(itemElement, { ...selected.piece, kind: selected.kind });
  });
  const endDrag = () => {
    if (!draggedItemId && !rotatingScene && !activeInkStroke) return;
    draggedItemId = null;
    rotatingScene = false;
    activeInkStroke = null;
    scene.classList.remove('is-editing', 'is-rotating');
    delete scene.dataset.spinYaw;
    renderInkControls();
  };
  scene.addEventListener('pointerup', endDrag);
  scene.addEventListener('pointercancel', endDrag);
  scene.addEventListener('keydown', (event) => {
    const element = event.target.closest('.cake-item');
    if (!element) return;
    const selected = findPlacedItem(element.dataset.uid);
    if (!selected) return;
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      removePlacedItem(element.dataset.uid);
      return;
    }
    const delta = event.shiftKey ? 5 : 2;
    const moves = { ArrowLeft: [-delta, 0], ArrowRight: [delta, 0], ArrowUp: [0, -delta], ArrowDown: [0, delta] };
    if (!moves[event.key]) return;
    event.preventDefault();
    selected.piece.x = Math.max(6, Math.min(94, selected.piece.x + moves[event.key][0]));
    selected.piece.y = Math.max(6, Math.min(94, selected.piece.y + moves[event.key][1]));
    setItemAppearance(element, { ...selected.piece, kind: selected.kind });
    selectPlacedItem(element.dataset.uid);
  });
}

function initializeFinishScreen() {
  let cake;
  try {
    cake = JSON.parse(sessionStorage.getItem('atelier-sucre-current-cake') || 'null');
  } catch {
    cake = null;
  }
  if (!cake || !byId(sponges, cake.sponge) || !byId(creams, cake.cream)) {
    window.location.replace('/');
    return;
  }
  Object.assign(state, structuredClone(defaults), cake);
  state.inkColor = /^#[\da-f]{6}$/i.test(state.inkColor) ? state.inkColor : defaults.inkColor;
  state.candleColor = /^#[\da-f]{6}$/i.test(state.candleColor) ? state.candleColor : defaults.candleColor;
  state.inkWidth = Number.isFinite(Number(state.inkWidth)) ? Math.max(.5, Math.min(5, Number(state.inkWidth))) : defaults.inkWidth;
  state.toppings = normalizeInstances(cake.toppings, 'toppings');
  state.decorations = normalizeInstances(cake.decorations, 'decorations');
  state.ink = normalizeInkStrokes(cake.ink);
  state.tiers = [1, 2, 3].includes(Number(cake.tiers)) ? Number(cake.tiers) : 1;
  createCakeStack($('#finish-cake-stack'));
  $('#finish-cake-name').textContent = state.name || 'あなただけのケーキ';
  const sponge = byId(sponges, state.sponge);
  const cream = byId(creams, state.cream);
  $('#finish-cake-summary').textContent = `${sponge.flavor} · ${cream.fullName}`;
  $('#save-final-cake').addEventListener('click', (event) => {
    const cakes = readShop();
    cakes.push({ ...state, toppings: state.toppings.map((piece) => ({ ...piece })), decorations: state.decorations.map((piece) => ({ ...piece })) });
    try {
      localStorage.setItem('atelier-sucre-shop', JSON.stringify(cakes));
      event.currentTarget.disabled = true;
      event.currentTarget.textContent = 'お店に飾りました ♡';
      showToast('ケーキをお店に並べました ♡');
    } catch {
      showToast('保存できませんでした。ブラウザーの設定をご確認ください。');
    }
  });
  $('#restart-cake').addEventListener('click', () => {
    sessionStorage.removeItem('atelier-sucre-current-cake');
    window.location.href = '/';
  });
}

if ($('#finish-cake-stack')) {
  initializeFinishScreen();
} else {
  initialize();
  bindEvents();
  bindCakeEditing();
}

(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const canvas = byId('drawing');
  const wrap = byId('canvas-wrap');
  if (!window.paper) {
    byId('tool-hint').textContent = 'Không tải được Paper.js. Hãy kiểm tra tệp thư viện.';
    return;
  }

  paper.setup(canvas);
  const view = paper.view;
  const artwork = paper.project.activeLayer;
  const guides = new paper.Layer({ name: 'Selection' });
  artwork.activate();
  const P = (x, y) => new paper.Point(x, y);
  const buttons = [...document.querySelectorAll('[data-tool]')];
  const fields = ['x', 'y', 'w', 'h'].map((key) => byId('prop-' + key));
  const format = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
  const names = { rect: 'Hình chữ nhật', triangle: 'Hình tam giác', circle: 'Hình tròn', ellipse: 'Hình elip', line: 'Đường thẳng', pen: 'Đường nhiều điểm', group: 'Nhóm' };
  const hints = {
    select: 'Chọn hình để di chuyển. Giữ Shift và nhấp để chọn thêm hoặc bỏ chọn hình.',
    node: 'Chọn hình, kéo điểm hoặc tay nắm để chỉnh đường cong.',
    rect: 'Kéo trên bảng để vẽ hình chữ nhật. Giữ Shift để vẽ hình vuông.',
    triangle: 'Kéo để vẽ tam giác. Giữ Shift để vẽ tam giác đều.',
    circle: 'Kéo từ tâm để vẽ hình tròn.',
    ellipse: 'Kéo để vẽ elip. Giữ Shift để vẽ hình tròn.',
    line: 'Kéo để vẽ đường thẳng. Giữ Shift để khóa góc 45°.',
    pen: 'Nhấp để thêm điểm. Nhấp điểm đầu để khép kín hoặc nhấn Enter để kết thúc.',
    add: 'Nhấp lên đường để thêm điểm. Kéo điểm mới hoặc điểm có sẵn để đổi đường bao.',
    pan: 'Kéo để di chuyển bảng vẽ.'
  };
  let tool = 'select';
  let selected = null;
  let selection = new Set();
  let gesture = null;
  let draft = null;
  let penPath = null;
  let keyboardPoint = null;
  let keyboardNode = -1;
  let history = [];
  let historyIndex = 0;

  function snapshot() {
    function serialize(path) {
      if (path instanceof paper.Group) return { type: 'group', children: path.children.map(serialize) };
      return {
      type: path.data.type,
      closed: path.closed,
      stroke: path.strokeColor?.toCSS(true) || '#245f88',
      fill: path.fillColor?.toCSS(true) || null,
      width: path.strokeWidth,
      segments: path.segments.map((s) => [s.point.x, s.point.y, s.handleIn.x, s.handleIn.y, s.handleOut.x, s.handleOut.y])
      };
    }
    return JSON.stringify(artwork.children.map(serialize));
  }

  function selectItems(items) {
    selection = new Set(items);
    selected = selection.size === 1 ? [...selection][0] : null;
  }

  function leafPaths(item) {
    return item instanceof paper.Group ? item.children.flatMap(leafPaths) : [item];
  }

  function selectionBounds() {
    return [...selection].reduce((bounds, item) => bounds ? bounds.unite(item.bounds) : item.bounds.clone(), null);
  }

  function record() {
    const state = snapshot();
    if (history[historyIndex] === state) return;
    history = history.slice(0, historyIndex + 1);
    history.push(state);
    if (history.length > 100) history.shift();
    historyIndex = history.length - 1;
    updateHistory();
  }

  function updateHistory() {
    byId('undo').disabled = historyIndex <= 0;
    byId('redo').disabled = historyIndex >= history.length - 1;
  }

  function restore(index) {
    if (index < 0 || index >= history.length) return;
    cancelDraft();
    gesture = null;
    keyboardPoint = null;
    keyboardNode = -1;
    selectItems([]);
    artwork.removeChildren();
    artwork.activate();
    function deserialize(data) {
      if (data.type === 'group') {
        const group = new paper.Group({ insert: false });
        group.data.type = 'group';
        data.children.forEach((child) => group.addChild(deserialize(child)));
        return group;
      }
      const path = new paper.Path({ closed: data.closed, strokeColor: data.stroke, strokeWidth: data.width, fillColor: data.fill });
      path.data.type = data.type;
      data.segments.forEach(([x, y, ix, iy, ox, oy]) => path.add(new paper.Segment(P(x, y), P(ix, iy), P(ox, oy))));
      return path;
    }
    JSON.parse(history[index]).forEach((data) => artwork.addChild(deserialize(data)));
    historyIndex = index;
    updateHistory();
    refresh();
  }

  function selectTool(next) {
    cancelDraft();
    gesture = null;
    tool = next;
    if (next === 'select' && selection.size) {
      selectItems([...selection].map((item) => {
        while (item.parent && item.parent !== artwork) item = item.parent;
        return item;
      }));
    }
    if ((next === 'node' || next === 'add') && (selection.size > 1 || selected instanceof paper.Group)) selectItems([]);
    keyboardPoint = null;
    keyboardNode = -1;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tool === next)));
    byId('tool-hint').textContent = hints[next];
    canvas.style.cursor = next === 'pan' ? 'grab' : next === 'select' || next === 'node' ? 'default' : 'crosshair';
    refresh();
  }

  function cancelDraft() {
    draft?.remove();
    draft = null;
    penPath?.remove();
    penPath = null;
  }

  function redrawGuides() {
    guides.removeChildren();
    if (!selection.size && !keyboardPoint) return;
    guides.activate();
    const z = view.zoom;
    const color = '#2366d1';
    if (selected instanceof paper.Path && selected.isInserted() && (tool === 'node' || tool === 'add')) {
      selected.segments.forEach((s, index) => {
        if (tool === 'node') {
          [s.handleIn, s.handleOut].forEach((handle) => {
            if (handle.length < 0.001) return;
            const end = s.point.add(handle);
            new paper.Path.Line({ from: s.point, to: end, strokeColor: color, strokeWidth: 1 / z });
            new paper.Path.Circle({ center: end, radius: 3.5 / z, fillColor: '#ffffff', strokeColor: color, strokeWidth: 1 / z });
          });
        }
        new paper.Path.Rectangle({
          rectangle: new paper.Rectangle(s.point.subtract(P(4 / z, 4 / z)), new paper.Size(8 / z, 8 / z)),
          fillColor: index === keyboardNode ? color : '#ffffff', strokeColor: color, strokeWidth: 1.5 / z
        });
      });
    } else if (selection.size) {
      selection.forEach((item) => {
        new paper.Path.Rectangle({ rectangle: item.bounds.expand(8 / z), strokeColor: color, strokeWidth: 1 / z, dashArray: [4 / z, 3 / z] });
      });
    }
    if (keyboardPoint) {
      const r = 7 / z;
      new paper.Path.Line({ from: keyboardPoint.subtract(P(r, 0)), to: keyboardPoint.add(P(r, 0)), strokeColor: color, strokeWidth: 1 / z });
      new paper.Path.Line({ from: keyboardPoint.subtract(P(0, r)), to: keyboardPoint.add(P(0, r)), strokeColor: color, strokeWidth: 1 / z });
    }
    artwork.activate();
  }

  function refresh() {
    const has = selection.size > 0;
    const bounds = has ? selectionBounds() : null;
    const paths = [...selection].flatMap(leafPaths);
    byId('selection-name').textContent = selection.size > 1 ? selection.size + ' hình đã chọn' : has ? (names[selected.data.type] || 'Hình đã chọn') : 'Chưa chọn hình';
    fields.forEach((field, i) => {
      field.disabled = !has;
      const value = bounds ? [bounds.x, bounds.y, bounds.width, bounds.height][i] : null;
      field.value = value === null ? '' : Number(value.toFixed(3));
    });
    byId('area').textContent = has ? format.format(paths.reduce((sum, path) => sum + (path.closed ? Math.abs(path.area) : 0), 0)) + ' mm²' : '—';
    byId('length').textContent = has ? format.format(paths.reduce((sum, path) => sum + path.length, 0)) + ' mm' : '—';
    ['stroke', 'fill', 'use-fill'].forEach((id) => { byId(id).disabled = !has; });
    if (has) {
      byId('stroke').value = paths[0]?.strokeColor?.toCSS(true).slice(0, 7) || '#245f88';
      byId('fill').value = paths[0]?.fillColor?.toCSS(true).slice(0, 7) || '#dbeef7';
      byId('use-fill').checked = paths.some((path) => !!path.fillColor);
      byId('use-fill').disabled = !paths.some((path) => path.closed);
    } else {
      byId('use-fill').checked = false;
    }
    byId('delete').disabled = !has;
    byId('group').disabled = selection.size < 2 || [...selection].some((item) => item.parent !== artwork);
    byId('ungroup').disabled = !(selected instanceof paper.Group) || selected.parent !== artwork;
    redrawGuides();
    view.requestUpdate();
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return view.viewToProject(P((event.clientX - rect.left) * view.viewSize.width / rect.width,
      (event.clientY - rect.top) * view.viewSize.height / rect.height));
  }

  function screenPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return P(event.clientX - rect.left, event.clientY - rect.top);
  }

  function hitPath(point, strokeOnly = false, wholeObject = false) {
    const tolerance = 8 / view.zoom;
    for (const root of [...artwork.children].reverse()) {
      for (const path of leafPaths(root).reverse()) {
        if (path === penPath || path === draft) continue;
        const location = path.getNearestLocation(point);
        if (location && location.point.getDistance(point) <= tolerance) return { path: wholeObject ? root : path, location };
        if (!strokeOnly && path.closed && path.contains(point)) return { path: wholeObject ? root : path, location: null };
      }
    }
    return null;
  }

  function applyStyle(path, type) {
    path.data.type = type;
    path.strokeColor = '#245f88';
    path.strokeWidth = 1.5;
    path.fillColor = null;
    return path;
  }

  function makeShape(type, start, end, shift) {
    const delta = end.subtract(start);
    if (type === 'line') {
      if (shift && delta.length) end = start.add(new paper.Point({ length: delta.length, angle: Math.round(delta.angle / 45) * 45 }));
      return new paper.Path.Line(start, end);
    }
    if (type === 'circle') return new paper.Path.Circle(start, delta.length);
    if (type === 'triangle') {
      if (shift) {
        const side = Math.max(Math.abs(delta.x), Math.abs(delta.y) * 2 / Math.sqrt(3));
        end = start.add(P((delta.x < 0 ? -1 : 1) * side, (delta.y < 0 ? -1 : 1) * side * Math.sqrt(3) / 2));
      }
      const box = new paper.Rectangle(start, end);
      return new paper.Path({ segments: [box.topCenter, box.bottomRight, box.bottomLeft], closed: true });
    }
    if (shift) {
      const size = Math.max(Math.abs(delta.x), Math.abs(delta.y));
      end = start.add(P(delta.x < 0 ? -size : size, delta.y < 0 ? -size : size));
    }
    const rect = new paper.Rectangle(start, end);
    return type === 'rect' ? new paper.Path.Rectangle(rect) : new paper.Path.Ellipse(rect);
  }

  function finishPen(close) {
    if (!penPath) return;
    if (penPath.segments.length < (close ? 3 : 2)) { cancelDraft(); refresh(); return; }
    penPath.closed = close;
    selectItems([penPath]);
    penPath = null;
    record();
    refresh();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.button !== 1) return;
    event.preventDefault();
    keyboardPoint = null;
    keyboardNode = -1;
    canvas.focus({ preventScroll: true });
    const point = pointFromEvent(event);
    artwork.activate();
    if (tool === 'pan' || event.button === 1) {
      gesture = { kind: 'pan', screen: screenPoint(event), center: view.center.clone() };
    } else if (tool === 'pen') {
      if (penPath && penPath.segments.length >= 3 && point.getDistance(penPath.firstSegment.point) < 10 / view.zoom) {
        finishPen(true);
        return;
      }
      if (!penPath) {
        selectItems([]);
        penPath = applyStyle(new paper.Path(), 'pen');
      }
      if (!penPath.lastSegment || penPath.lastSegment.point.getDistance(point) > 2 / view.zoom) penPath.add(point);
      if (event.detail > 1) finishPen(false);
      refresh();
      return;
    } else if (tool === 'add') {
      const hit = hitPath(point, true);
      if (hit?.location) {
        selectItems([hit.path]);
        const loc = hit.location;
        const existing = selected.segments.find((s) => s.point.getDistance(point) <= 8 / view.zoom);
        const segment = existing || selected.divideAt(loc);
        if (segment) {
          keyboardNode = segment.index;
          gesture = { kind: 'segment', segment, part: 'point' };
        }
      }
      refresh();
    } else if (tool === 'select' || tool === 'node') {
      if (tool === 'node' && selected && !(selected instanceof paper.Group)) {
        for (const segment of selected.segments) {
          for (const part of ['handleIn', 'handleOut', 'point']) {
            const target = part === 'point' ? segment.point : segment.point.add(segment[part]);
            if (part !== 'point' && segment[part].length < 0.001) continue;
            if (target.getDistance(point) <= 8 / view.zoom) {
              gesture = { kind: 'segment', segment, part };
              keyboardNode = segment.index;
              break;
            }
          }
          if (gesture) break;
        }
      }
      if (!gesture) {
        const hit = hitPath(point, false, tool === 'select');
        if (tool === 'select' && event.shiftKey) {
          const items = new Set(selection);
          if (hit) items.has(hit.path) ? items.delete(hit.path) : items.add(hit.path);
          selectItems(items);
        } else {
          if (!hit || !selection.has(hit.path) || tool === 'node') selectItems(hit ? [hit.path] : []);
          if (selection.size) gesture = { kind: 'move', previous: point };
        }
      }
      refresh();
    } else {
      selectItems([]);
      gesture = { kind: 'draw', start: point, type: tool };
      refresh();
    }
    if (gesture) canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!gesture) return;
    const point = pointFromEvent(event);
    artwork.activate();
    if (gesture.kind === 'pan') {
      const delta = screenPoint(event).subtract(gesture.screen).divide(view.zoom);
      view.center = gesture.center.subtract(delta);
    } else if (gesture.kind === 'move' && selection.size) {
      selection.forEach((item) => item.translate(point.subtract(gesture.previous)));
      gesture.previous = point;
    } else if (gesture.kind === 'segment') {
      const { segment, part } = gesture;
      if (part === 'point') segment.point = point;
      else segment[part] = point.subtract(segment.point);
    } else if (gesture.kind === 'draw') {
      draft?.remove();
      draft = applyStyle(makeShape(gesture.type, gesture.start, point, event.shiftKey), gesture.type);
      view.requestUpdate();
      return;
    }
    refresh();
  });

  function endGesture(event, cancelled = false) {
    if (!gesture) return;
    const kind = gesture.kind;
    if (kind === 'draw') {
      if (!cancelled && draft && (draft.bounds.width > 0.5 || draft.bounds.height > 0.5)) {
        selectItems([draft]);
        draft = null;
        record();
      } else {
        draft?.remove();
        draft = null;
      }
    } else if (kind === 'move' || kind === 'segment') {
      record();
    }
    gesture = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    refresh();
  }

  canvas.addEventListener('pointerup', (event) => endGesture(event));
  canvas.addEventListener('pointercancel', (event) => endGesture(event, true));
  canvas.addEventListener('dblclick', (event) => {
    event.preventDefault();
    if (tool === 'pen') finishPen(false);
  });

  function removeSelected() {
    if (!selection.size) return;
    selection.forEach((item) => item.remove());
    selectItems([]);
    record();
    refresh();
  }

  function groupSelected() {
    const items = [...selection].sort((a, b) => a.index - b.index);
    if (items.length < 2 || items.some((item) => item.parent !== artwork)) return;
    const index = items[0].index;
    const group = new paper.Group({ insert: false });
    group.data.type = 'group';
    items.forEach((item) => group.addChild(item));
    artwork.insertChild(index, group);
    selectItems([group]);
    record();
    refresh();
  }

  function ungroupSelected() {
    if (!(selected instanceof paper.Group) || selected.parent !== artwork) return;
    const index = selected.index;
    const items = selected.removeChildren();
    selected.remove();
    artwork.insertChildren(index, items);
    selectItems(items);
    record();
    refresh();
  }

  function setZoom(zoom, anchor) {
    const before = anchor ? view.viewToProject(anchor) : null;
    view.zoom = Math.max(0.1, Math.min(8, zoom));
    if (before) view.center = view.center.add(before.subtract(view.viewToProject(anchor)));
    byId('zoom-value').textContent = Math.round(view.zoom * 100) + '%';
    redrawGuides();
    view.requestUpdate();
  }

  function fit() {
    if (!artwork.children.length) {
      view.center = P(500, 350);
      setZoom(1);
      return;
    }
    const bounds = artwork.bounds;
    view.center = bounds.center;
    setZoom(Math.min((view.viewSize.width - 60) / Math.max(bounds.width, 1), (view.viewSize.height - 60) / Math.max(bounds.height, 1)));
  }

  buttons.forEach((button) => button.addEventListener('click', () => selectTool(button.dataset.tool)));
  byId('undo').addEventListener('click', () => restore(historyIndex - 1));
  byId('redo').addEventListener('click', () => restore(historyIndex + 1));
  byId('delete').addEventListener('click', removeSelected);
  byId('group').addEventListener('click', groupSelected);
  byId('ungroup').addEventListener('click', ungroupSelected);
  byId('zoom-in').addEventListener('click', () => setZoom(view.zoom * 1.25));
  byId('zoom-out').addEventListener('click', () => setZoom(view.zoom / 1.25));
  byId('fit').addEventListener('click', fit);
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    setZoom(view.zoom * Math.exp(-event.deltaY * 0.0015), screenPoint(event));
  }, { passive: false });
  byId('grid').addEventListener('change', (event) => wrap.classList.toggle('no-grid', !event.target.checked));

  fields.forEach((field, index) => field.addEventListener('change', () => {
    if (!selection.size || field.value === '') { refresh(); return; }
    const value = Number(field.value);
    if (!Number.isFinite(value)) { refresh(); return; }
    const bounds = selectionBounds();
    selection.forEach((item) => {
      if (index === 0) item.translate(P(value - bounds.x, 0));
      if (index === 1) item.translate(P(0, value - bounds.y));
      if (index === 2 && value > 0 && bounds.width > 0) item.scale(value / bounds.width, 1, bounds.topLeft);
      if (index === 3 && value > 0 && bounds.height > 0) item.scale(1, value / bounds.height, bounds.topLeft);
    });
    record();
    refresh();
  }));
  byId('stroke').addEventListener('change', (event) => {
    if (selection.size) {
      [...selection].flatMap(leafPaths).forEach((path) => { path.strokeColor = event.target.value; });
      record();
      refresh();
    }
  });
  byId('fill').addEventListener('change', (event) => {
    if (selection.size && byId('use-fill').checked) {
      [...selection].flatMap(leafPaths).filter((path) => path.closed).forEach((path) => { path.fillColor = event.target.value; });
      record();
      refresh();
    }
  });
  byId('use-fill').addEventListener('change', (event) => {
    [...selection].flatMap(leafPaths).filter((path) => path.closed).forEach((path) => {
      path.fillColor = event.target.checked ? byId('fill').value : null;
    });
    record();
    refresh();
  });

  byId('export').addEventListener('click', () => {
    if (!artwork.children.length) {
      byId('tool-hint').textContent = 'Hãy vẽ ít nhất một hình trước khi xuất SVG.';
      return;
    }
    const bounds = artwork.strokeBounds;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('xmlns', ns);
    svg.setAttribute('width', Math.max(bounds.width, 1) + 'mm');
    svg.setAttribute('height', Math.max(bounds.height, 1) + 'mm');
    svg.setAttribute('viewBox', [bounds.x, bounds.y, Math.max(bounds.width, 1), Math.max(bounds.height, 1)].join(' '));
    svg.appendChild(artwork.exportSVG({ asString: false }).cloneNode(true));
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '2d-design.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    const key = event.key.toLowerCase();
    if (event.target === canvas && !event.altKey) {
      const arrows = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown'];
      const step = event.shiftKey ? 10 : 1;
      if (tool === 'node' && selected instanceof paper.Path && (key === '[' || key === ']')) {
        event.preventDefault();
        const count = selected.segments.length;
        keyboardNode = keyboardNode < 0 ? (key === ']' ? 0 : count - 1) : (keyboardNode + (key === ']' ? 1 : -1) + count) % count;
        byId('tool-hint').textContent = 'Điểm ' + (keyboardNode + 1) + '/' + count + '. Dùng phím mũi tên để di chuyển.';
        refresh();
        return;
      }
      if (tool === 'node' && selected instanceof paper.Path && keyboardNode >= 0 && arrows.includes(key)) {
        event.preventDefault();
        selected.segments[keyboardNode].point = selected.segments[keyboardNode].point.add(P(
          key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0,
          key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0));
        record();
        refresh();
        return;
      }
      if (['rect', 'triangle', 'circle', 'ellipse', 'line', 'pen', 'add', 'select'].includes(tool) &&
          (arrows.includes(key) && (tool !== 'select' || keyboardPoint) || key === 'enter' && (!selected || tool !== 'select'))) {
        event.preventDefault();
        keyboardPoint ||= view.center.clone();
        if (arrows.includes(key)) {
          const distance = event.shiftKey ? 10 : 1;
          keyboardPoint = keyboardPoint.add(P(key === 'arrowleft' ? -distance : key === 'arrowright' ? distance : 0,
            key === 'arrowup' ? -distance : key === 'arrowdown' ? distance : 0));
        } else if (tool === 'select' || tool === 'add') {
          const hit = hitPath(keyboardPoint, tool === 'add', tool === 'select');
          selectItems(hit ? [hit.path] : []);
          if (tool === 'select' && selected) keyboardPoint = null;
          if (tool === 'add' && hit?.location && selected.segments.every((s) => s.point.getDistance(hit.location.point) > 3 / view.zoom)) {
            selected.divideAt(hit.location);
            record();
          }
        } else if (tool === 'pen') {
          if ((event.ctrlKey || event.metaKey) && penPath) {
            finishPen(false);
          } else {
            artwork.activate();
            penPath ||= applyStyle(new paper.Path(), 'pen');
            selectItems([]);
            if (penPath.segments.length >= 3 && penPath.firstSegment.point.getDistance(keyboardPoint) < 3 / view.zoom) finishPen(true);
            else penPath.add(keyboardPoint);
          }
        } else if (!gesture) {
          selectItems([]);
          gesture = { kind: 'keyboard-draw', start: keyboardPoint.clone() };
          byId('tool-hint').textContent = 'Di chuyển bằng phím mũi tên, nhấn Enter để kết thúc.';
        } else if (gesture.kind === 'keyboard-draw' && keyboardPoint.getDistance(gesture.start) > 0.5) {
          artwork.activate();
          selectItems([applyStyle(makeShape(tool, gesture.start, keyboardPoint, false), tool)]);
          gesture = null;
          record();
        }
        refresh();
        return;
      }
    }
    if ((event.ctrlKey || event.metaKey) && key === 'g') {
      event.preventDefault();
      event.shiftKey ? ungroupSelected() : groupSelected();
    } else if ((event.ctrlKey || event.metaKey) && key === 'a') {
      event.preventDefault();
      selectTool('select');
      selectItems(artwork.children);
      refresh();
    } else if ((event.ctrlKey || event.metaKey) && key === 'z') {
      event.preventDefault();
      restore(historyIndex + (event.shiftKey ? 1 : -1));
    } else if ((event.ctrlKey || event.metaKey) && key === 'y') {
      event.preventDefault();
      restore(historyIndex + 1);
    } else if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    } else if (key === 'escape') {
      cancelDraft();
      gesture = null;
      keyboardPoint = null;
      keyboardNode = -1;
      selectItems([]);
      selectTool('select');
    } else if (key === 'enter' && penPath) {
      event.preventDefault();
      finishPen(false);
    } else if ((key === 'delete' || key === 'backspace') && selection.size) {
      event.preventDefault();
      removeSelected();
    } else if (selection.size && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
      event.preventDefault();
      const step = event.shiftKey ? 10 : 1;
      selection.forEach((item) => item.translate(P(key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0,
        key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0)));
      record();
      refresh();
    } else {
      const shortcuts = { v: 'select', a: 'node', r: 'rect', t: 'triangle', c: 'circle', e: 'ellipse', l: 'line', p: 'pen', n: 'add', h: 'pan' };
      if (shortcuts[key]) selectTool(shortcuts[key]);
    }
  });

  function resize() {
    const width = Math.max(1, wrap.clientWidth);
    const height = Math.max(1, wrap.clientHeight);
    view.viewSize = new paper.Size(width, height);
    redrawGuides();
    view.requestUpdate();
  }

  history = [snapshot()];
  updateHistory();
  resize();
  view.center = P(500, 350);
  new ResizeObserver(resize).observe(wrap);
  selectTool('select');
})();

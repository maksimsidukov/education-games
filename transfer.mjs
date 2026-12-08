// Hit testing stays in screen coordinates, including when the game is drawn sideways.
export function connectPieces(board, drop) {
  let selected = null;
  let drag = null;
  function choose(piece) {
    selected?.setAttribute('aria-pressed', 'false');
    selected = piece;
    selected?.setAttribute('aria-pressed', 'true');
  }
  function cancel() {
    if (!drag) return;
    const { piece, id, ghost } = drag;
    drag = null;
    ghost?.remove();
    piece.classList.remove('piece-lifted');
    if (piece.hasPointerCapture(id)) piece.releasePointerCapture(id);
  }
  function place(target) {
    const piece = selected;
    choose(null);
    if (piece && !piece.disabled && target && !target.disabled) drop(piece, target);
  }
  board.addEventListener('pointerdown', event => {
    const piece = event.target.closest('[data-piece]');
    if (drag || !piece || piece.disabled || !event.isPrimary || event.button !== 0) return;
    choose(piece);
    drag = { piece, id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
    piece.setPointerCapture(event.pointerId);
  });
  board.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
      const ghost = drag.piece.cloneNode(true);
      ghost.classList.add('transfer-ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.tabIndex = -1;
      ghost.style.width = drag.piece.offsetWidth + 'px';
      ghost.style.height = drag.piece.offsetHeight + 'px';
      document.body.append(ghost);
      drag.piece.classList.add('piece-lifted');
      drag.ghost = ghost;
    }
    drag.ghost.style.left = event.clientX + 'px';
    drag.ghost.style.top = event.clientY + 'px';
  });
  board.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const moved = drag.ghost || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 5;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-destination]');
    cancel();
    if (moved) place(board.contains(target) ? target : null);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    board.addEventListener(type, event => {
      if (drag?.id === event.pointerId) { cancel(); choose(null); }
    });
  }
  board.addEventListener('click', event => {
    const piece = event.target.closest('[data-piece]');
    if (piece && event.detail === 0 && !piece.disabled) choose(piece);
    const target = event.target.closest('[data-destination]');
    if (target) place(target);
  });
  return () => { cancel(); choose(null); };
}

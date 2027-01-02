// Every slider of the character creator, moved on the page itself from one end to the other: the picture of the hero has to change each time.
window.playSliders = async (g, fem) => {
  const bad = [], note = [], nap = ms => new Promise(r => setTimeout(r, ms)), N = 260, c = document.createElement('canvas'), R = g.renderer; c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  const press = s => { const b = g.ui.panel.querySelector(`[data-do="${s}"]`); if (!b) throw Error('no button ' + s); b.click(); }, sliders = () => [...g.ui.panel.querySelectorAll('.tune input')], raf = window.requestAnimationFrame;
  const move = async (i, v) => { const e = sliders()[i], old = g.stage; e.value = v; e.dispatchEvent(new Event('input')); for (let k = 0; k < 600 && (g.stage === old || g.stage.draft); k++) await nap(10); if (g.stage === old) throw Error('the figure never changed'); };
  /** The figure alone, always in the same pose and the same light. */
  const shot = (face, yaw) => {
    const was = g.stage, dice = Math.random; Math.random = () => 0.5; const r = new was.constructor(was.look); r.hero = true; r.setWeapon(null); r.phase = 1; g.scene.add(r.group); r.group.position.copy(was.group.position); const eye = was.constructor.eye, seen = eye.clone(); eye.copy(r.group.position); eye.z += 1.2; eye.y += 1.6; /* it looks as close as in the creator, so its face is painted */ for (let i = 0; i < 12; i++) r.update(1 / 30, { sp: 0, ground: true, combat: false, vy: 0 }); Math.random = dice; eye.copy(seen);
    r.group.rotation.y = yaw; r.group.updateMatrixWorld(true); const P = r.group.position, C = g.camera, m = C.layers.mask, y = P.y + (face ? 1.63 : 0.95), sky = g.scene.background, fog = g.scene.fog; C.clearViewOffset(); C.aspect = 1; C.fov = face ? 12.5 : 25; C.updateProjectionMatrix(); C.position.set(P.x, y, P.z + (face ? 1.15 : 4.9)); C.lookAt(P.x, y, P.z);
    g.scene.traverse(o => { if (o.isLight) o.layers.enable(5); }); r.group.traverse(o => o.layers.enable(5)); C.layers.set(5); g.scene.background = null; g.scene.fog = null; R.setPixelRatio(1); R.setSize(N, N, false); R.setClearColor(0x3fff3f, 1); R.render(g.scene, C); x.drawImage(R.domElement, 0, 0); C.layers.mask = m; g.scene.background = sky; g.scene.fog = fog; g.scene.remove(r.group); r.dispose(); return x.getImageData(0, 0, N, N).data;
  }, apart = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) n++; return (n / N / N) * 100; };
  try {
    g.ui.create(0); window.requestAnimationFrame = () => 0; press('step:1'); press('fem:' + fem); let least = [99, ''];
    for (const [page, part] of [[1], [2, 'face'], [2, 'eyes'], [2, 'brows'], [2, 'nose'], [2, 'lips'], [3]]) {
      press('step:' + page); if (part) press('part:' + part);
      for (let i = 0; i < sliders().length; i++) { const e = sliders()[i], rest = e.value, what = `${part ?? ''} ${e.previousElementSibling.textContent}`.trim(), face = page === 2, two = () => [shot(face, 0), shot(face, 1.35)]; await move(i, e.min); const A = two(); await move(i, e.max); const B = two(); await move(i, rest); const d = Math.max(apart(A[0], B[0]), apart(A[1], B[1])); note.push(`${what} ${d.toFixed(1)}`); if (d < least[0]) least = [d, what]; if (d < 0.25) bad.push(`${what} hardly changes anything: ${d.toFixed(2)}% of the picture`); }
    }
    return { bad, err: [], note: `${note.length} sliders, the smallest change is ${least[1]} with ${least[0].toFixed(1)}%`, all: note };
  } catch (e) { return { bad, err: [e.stack.slice(0, 500)], note: '' }; } finally { window.requestAnimationFrame = raf; }
};

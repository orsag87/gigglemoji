import { useEffect, useRef, useState, type PointerEvent as RPE } from 'react';
import { Icon } from '../components/Icons';
import { Modal } from '../components/Ui';

/** Saved photo size: plenty for a 512px emoji, small enough to keep lots on the phone. */
export const PHOTO_PX = 400;

interface View { x: number; y: number; s: number }

/** Fit the circle: the picture must always cover the whole box. */
function clampView(v: View, w: number, h: number, box: number, min: number): View {
  const s = Math.min(min * 6, Math.max(min, v.s));
  const x = Math.min(0, Math.max(box - w * s, v.x));
  const y = Math.min(0, Math.max(box - h * s, v.y));
  return { x, y, s };
}

/** Draw the chosen square of the photo into a small JPEG. */
export function cropToJpeg(img: CanvasImageSource, v: View, box: number, px = PHOTO_PX): string {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d')!;
  const k = px / box;
  const w = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width;
  const h = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, px, px);
  g.drawImage(img, v.x * k, v.y * k, w * v.s * k, h * v.s * k);
  return c.toDataURL('image/jpeg', 0.85);
}

/** Pinch and drag her photo inside the face circle, then save it. */
export function PhotoCrop({ file, onDone, onClose }: { file: File; onDone: (dataUrl: string) => void; onClose: () => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [box, setBox] = useState(300);
  const [v, setV] = useState<View>({ x: 0, y: 0, s: 1 });
  const boxRef = useRef<HTMLDivElement>(null);
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ v: View; pts: { x: number; y: number }[] } | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => setImg(im);
    im.onerror = () => setFailed(true);
    im.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!img || !boxRef.current) return;
    // offsetWidth ignores the modal's pop-in scale animation
    const b = boxRef.current.offsetWidth || 300;
    setBox(b);
    const min = b / Math.min(img.naturalWidth, img.naturalHeight);
    setV({ s: min, x: (b - img.naturalWidth * min) / 2, y: (b - img.naturalHeight * min) / 2 });
  }, [img]);

  const minS = img ? box / Math.min(img.naturalWidth, img.naturalHeight) : 1;
  const fix = (n: View) => (img ? clampView(n, img.naturalWidth, img.naturalHeight, box, minS) : n);

  /** Zoom around a point in the box, keeping that point still. */
  const zoomAt = (from: View, s: number, cx: number, cy: number): View => {
    const k = s / from.s;
    return { s, x: cx - (cx - from.x) * k, y: cy - (cy - from.y) * k };
  };

  const pt = (e: RPE) => {
    const el = boxRef.current!;
    const r = el.getBoundingClientRect();
    const k = el.offsetWidth / (r.width || 1);
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };
  const reset = () => (start.current = { v, pts: [...ptrs.current.values()] });
  const down = (e: RPE) => {
    e.preventDefault();
    boxRef.current?.setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, pt(e));
    reset();
  };
  const move = (e: RPE) => {
    if (!ptrs.current.has(e.pointerId) || !start.current) return;
    ptrs.current.set(e.pointerId, pt(e));
    const now = [...ptrs.current.values()];
    const st = start.current;
    if (now.length >= 2 && st.pts.length >= 2) {
      const d0 = Math.hypot(st.pts[1].x - st.pts[0].x, st.pts[1].y - st.pts[0].y) || 1;
      const d1 = Math.hypot(now[1].x - now[0].x, now[1].y - now[0].y);
      const m0 = { x: (st.pts[0].x + st.pts[1].x) / 2, y: (st.pts[0].y + st.pts[1].y) / 2 };
      const m1 = { x: (now[0].x + now[1].x) / 2, y: (now[0].y + now[1].y) / 2 };
      const z = zoomAt(st.v, st.v.s * (d1 / d0), m0.x, m0.y);
      setV(fix({ ...z, x: z.x + m1.x - m0.x, y: z.y + m1.y - m0.y }));
    } else if (now.length === 1 && st.pts.length === 1) {
      setV(fix({ ...st.v, x: st.v.x + now[0].x - st.pts[0].x, y: st.v.y + now[0].y - st.pts[0].y }));
    }
  };
  const up = (e: RPE) => {
    ptrs.current.delete(e.pointerId);
    reset();
  };
  const zoom = Math.round((v.s / minS) * 100);

  return (
    <Modal label="Fit your photo" onClose={onClose} testId="photo-crop">
      <h2 className="sheet-name">Fit your photo</h2>
      {failed ? (
        <p className="modal-text">That picture would not open. Try another one!</p>
      ) : (
        <>
          <div
            className="crop-box"
            ref={boxRef}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            data-testid="crop-box"
          >
            {img && (
              <img
                src={img.src}
                alt=""
                draggable={false}
                style={{ width: img.naturalWidth * v.s, height: img.naturalHeight * v.s, transform: `translate(${v.x}px, ${v.y}px)` }}
              />
            )}
            <div className="crop-ring" aria-hidden="true" />
          </div>
          <label className="field-label crop-zoom">
            Zoom
            <input
              type="range"
              min={100}
              max={600}
              value={zoom}
              onChange={(e) => setV(fix(zoomAt(v, (minS * Number(e.target.value)) / 100, box / 2, box / 2)))}
              data-testid="crop-zoom"
            />
          </label>
          <p className="hint">Drag to move it. Pinch to zoom.</p>
        </>
      )}
      <div className="modal-btns">
        <button type="button" className="pill ghost" onClick={onClose}>Back</button>
        <button
          type="button"
          className="pill lime"
          disabled={!img}
          onClick={() => img && onDone(cropToJpeg(img, v, box))}
          data-testid="crop-save"
          data-autofocus
        >
          {Icon.check(24)} Use it
        </button>
      </div>
    </Modal>
  );
}

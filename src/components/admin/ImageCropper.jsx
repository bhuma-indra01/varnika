import React, { useEffect, useRef, useState } from "react";

const SHAPES = [["Original", 0], ["1:1", 1], ["4:5", 4 / 5], ["3:4", 3 / 4], ["2:3", 2 / 3], ["4:3", 4 / 3], ["3:2", 3 / 2], ["16:9", 16 / 9], ["9:16", 9 / 16], ["Free", -1]];
const SIDE = 1000;

export default function ImageCropper({ file, onDone, onCancel }) {
  const canvas = useRef(null);
  const last = useRef(null);
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [shape, setShape] = useState("4:5");
  const [free, setFree] = useState({ w: 80, h: 100 });
  const value = SHAPES.find(([name]) => name === shape)[1];
  const ratio = value === -1 ? free.w / free.h : value || (img ? img.width / img.height : 4 / 5);
  const W = Math.round(ratio >= 1 ? SIDE : SIDE * ratio);
  const H = Math.round(ratio >= 1 ? SIDE / ratio : SIDE);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => { setImg(image); setZoom(1); setPos({ x: 0, y: 0 }); };
    image.onerror = () => { window.alert("This photo cannot be opened"); onCancel(); };
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const scale = img ? Math.max(W / img.width, H / img.height) * zoom : 1;
  const clamp = (v, size, frame) => Math.min((size - frame) / 2, Math.max((frame - size) / 2, v));
  const x = img ? clamp(pos.x, img.width * scale, W) : 0;
  const y = img ? clamp(pos.y, img.height * scale, H) : 0;

  useEffect(() => {
    if (!img) return;
    const ctx = canvas.current.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, (W - img.width * scale) / 2 + x, (H - img.height * scale) / 2 + y, img.width * scale, img.height * scale);
  }, [img, scale, x, y, W, H]);

  const move = (e) => {
    if (!last.current) return;
    const zoomed = W / canvas.current.clientWidth;
    const dx = (e.clientX - last.current.x) * zoomed, dy = (e.clientY - last.current.y) * zoomed;
    last.current = { x: e.clientX, y: e.clientY };
    setPos({ x: x + dx, y: y + dy });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center gap-4 p-4">
      <canvas
        ref={canvas} width={W} height={H}
        className="max-w-full max-h-[50vh] min-h-0 touch-none bg-white cursor-move"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={move}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      />
      <div className="flex gap-2 max-w-full overflow-x-auto shrink-0">
        {SHAPES.map(([name]) => (
          <button key={name} type="button" onClick={() => { setShape(name); setPos({ x: 0, y: 0 }); }} className={`shrink-0 px-3 h-9 rounded text-sm ${shape === name ? "bg-primary text-primary-foreground" : "bg-white text-black"}`}>{name}</button>
        ))}
      </div>
      {shape === "Free" && [["w", "Width"], ["h", "Height"]].map(([key, label]) => (
        <label key={key} className="w-full max-w-xs flex items-center gap-3 text-white text-sm">
          <span className="w-12">{label}</span>
          <input type="range" min="30" max="100" value={free[key]} onChange={(e) => setFree({ ...free, [key]: Number(e.target.value) })} className="flex-1" />
        </label>
      ))}
      <span className="text-white text-xs">Zoom</span>
      <input type="range" min="1" max="4" step="0.01" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" className="w-full max-w-xs" />
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="h-11 px-6 rounded bg-white text-black">Skip</button>
        <button type="button" disabled={!img} onClick={() => canvas.current.toBlob(onDone, "image/jpeg", 0.82)} className="h-11 px-6 rounded bg-primary text-primary-foreground">Use photo</button>
      </div>
    </div>
  );
}

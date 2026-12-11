"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Trash2, Save, Download, Palette } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const COLORS = [
  "#173B5E", "#F47C65", "#4C9B79", "#F59E0B",
  "#EC4899", "#3B82F6", "#8B5CF6", "#10B981", "#000000",
];

type TemplateId = "blank" | "house" | "sun" | "butterfly" | "flower" | "rocket";

const TEMPLATES: Array<{ id: TemplateId; label: string; emoji: string }> = [
  { id: "blank", label: "Blank Pad", emoji: "📄" },
  { id: "house", label: "Cozy House", emoji: "🏠" },
  { id: "sun", label: "Sun & Cloud", emoji: "☀️" },
  { id: "butterfly", label: "Butterfly", emoji: "🦋" },
  { id: "flower", label: "Happy Flower", emoji: "🌸" },
  { id: "rocket", label: "Rocket", emoji: "🚀" },
];

interface SavedDrawing {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
}

export default function DrawingPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState("#F47C65");
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [template, setTemplate] = useState<TemplateId>("house");
  const [savedList, setSavedList] = useState<SavedDrawing[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("littlesteps_drawings");
    if (raw) {
      try {
        setSavedList(JSON.parse(raw));
      } catch {
        // ignore
      }
    }
  }, []);

  const drawTemplate = (tpl: TemplateId) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#173B5E";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    if (tpl === "house") {
      ctx.strokeRect(cx - 110, cy - 20, 220, 150);
      ctx.beginPath();
      ctx.moveTo(cx - 130, cy - 20);
      ctx.lineTo(cx, cy - 130);
      ctx.lineTo(cx + 130, cy - 20);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(cx - 28, cy + 45, 56, 85);
      ctx.strokeRect(cx - 85, cy + 15, 42, 42);
      ctx.strokeRect(cx + 43, cy + 15, 42, 42);
    } else if (tpl === "sun") {
      ctx.beginPath();
      ctx.arc(cx - 60, cy - 30, 55, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx - 60 + Math.cos(a) * 65, cy - 30 + Math.sin(a) * 65);
        ctx.lineTo(cx - 60 + Math.cos(a) * 90, cy - 30 + Math.sin(a) * 90);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx + 70, cy + 30, 35, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(cx + 105, cy + 10, 40, Math.PI, Math.PI * 2);
      ctx.arc(cx + 140, cy + 30, 35, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();
    } else if (tpl === "butterfly") {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 14, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 65, cy - 30, 55, 40, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 65, cy - 30, 55, 40, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 50, cy + 40, 40, 30, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 50, cy + 40, 40, 30, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (tpl === "flower") {
      ctx.beginPath();
      ctx.arc(cx, cy - 30, 32, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 58, cy - 30 + Math.sin(a) * 58, 28, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy + 50);
      ctx.lineTo(cx, cy + 155);
      ctx.stroke();
    } else if (tpl === "rocket") {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 130);
      ctx.quadraticCurveTo(cx + 55, cy - 40, cx + 40, cy + 80);
      ctx.lineTo(cx - 40, cy + 80);
      ctx.quadraticCurveTo(cx - 55, cy - 40, cx, cy - 130);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 25, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy + 40);
      ctx.lineTo(cx - 75, cy + 95);
      ctx.lineTo(cx - 40, cy + 80);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 40, cy + 40);
      ctx.lineTo(cx + 75, cy + 95);
      ctx.lineTo(cx + 40, cy + 80);
      ctx.stroke();
    }
  };

  useEffect(() => {
    drawTemplate(template);
  }, [template]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setDrawing(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.strokeStyle = isEraser ? "#FFFFFF" : color;
    ctx.lineWidth = isEraser ? brushSize * 2.5 : brushSize;
    ctx.lineCap = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => setDrawing(false);

  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const newItem: SavedDrawing = {
      id: String(Date.now()),
      title: TEMPLATES.find((t) => t.id === template)?.label || "My Drawing",
      dataUrl,
      createdAt: new Date().toLocaleTimeString(),
    };
    const updated = [newItem, ...savedList].slice(0, 12);
    setSavedList(updated);
    localStorage.setItem("littlesteps_drawings", JSON.stringify(updated));
    setSavedMsg("Drawing saved to your gallery! 🎨");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  const downloadDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `littlesteps-${template}-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full space-y-8">
        <div className="text-center space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            Creative Drawing &amp; Coloring Pad 🎨
          </h1>
          <p className="text-sm text-muted">
            Pick a coloring diagram or blank pad, choose your favorite colors, and save your artwork!
          </p>
        </div>

        {/* Coloring Templates */}
        <div className="flex flex-wrap justify-center gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTemplate(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                template === t.id
                  ? "bg-coral text-white border-coral shadow-sm"
                  : "bg-white text-editorial border-border hover:border-coral"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        {/* Spiral Drawing Pad */}
        <div className="bg-white rounded-3xl border-2 border-border shadow-md overflow-hidden max-w-3xl mx-auto">
          {/* Spiral Binding */}
          <div className="bg-soft-blue/70 py-2.5 px-4 flex justify-around border-b border-border">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="w-3.5 h-5 rounded-full border-2 border-editorial bg-ivory" />
            ))}
          </div>

          {/* Toolbar */}
          <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-ivory/50">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Palette className="w-4 h-4 text-editorial mr-1" />
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => { setColor(c); setIsEraser(false); }}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    color === c && !isEraser ? "border-editorial scale-110" : "border-white"
                  }`}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={2}
                max={20}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-20 accent-coral"
                title="Brush Size"
              />
              <button
                onClick={() => setIsEraser(!isEraser)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${
                  isEraser ? "bg-editorial text-white border-editorial" : "bg-white text-editorial border-border"
                }`}
              >
                <Eraser className="w-3.5 h-3.5" /> Eraser
              </button>
              <button
                onClick={() => drawTemplate(template)}
                className="px-3 py-1.5 rounded-full bg-white border border-border text-xs font-semibold text-editorial inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
              <button
                onClick={saveDrawing}
                className="px-4 py-1.5 rounded-full bg-coral text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={downloadDrawing}
                className="p-2 rounded-full bg-soft-blue text-editorial"
                title="Download PNG"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {savedMsg && (
            <div className="bg-success/15 text-success text-xs font-semibold text-center py-2">
              {savedMsg}
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={720}
            height={440}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={stopDraw}
            onPointerLeave={stopDraw}
            className="w-full h-auto touch-none cursor-crosshair bg-white block"
          />
        </div>

        {/* Saved Drawings Gallery */}
        {savedList.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-editorial text-center">
              Your Saved Art Gallery 🖼️
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {savedList.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-3 border border-border shadow-sm space-y-2">
                  <img src={item.dataUrl} alt={item.title} className="w-full h-32 object-contain rounded-xl bg-ivory" />
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-editorial">{item.title}</span>
                    <span className="text-muted">{item.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

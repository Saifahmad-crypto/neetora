import { PenTool, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'

export function ScratchpadDrawer() {
  const [open, setOpen] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawing = useRef(false)

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const clearCanvas = () => {
    const c = canvasRef.current
    if (!c) return
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-[#222D27] dark:border-slate-700 dark:text-slate-300"
      >
        <PenTool className="h-3.5 w-3.5" /> Rough Pad
      </button>
      {open && (
        <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-[#19221E]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Rough Work Scratchpad</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={clearCanvas} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                <Trash2 className="h-3 w-3" /> Clear
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close scratchpad">
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
          </div>
          <canvas
            ref={canvasRef}
            width={480}
            height={180}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={() => { drawing.current = false }}
            onPointerLeave={() => { drawing.current = false }}
            className="w-full touch-none rounded-xl border border-dashed border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-[#111815]"
          />
        </div>
      )}
    </div>
  )
}

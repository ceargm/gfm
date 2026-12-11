import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

export const interactiveControlSelector = 'a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"]), [role="button"]:not([aria-disabled="true"])'

export default function CustomCursor() {
  const [position, setPosition] = useState(null)
  const [isOverEditable, setIsOverEditable] = useState(false)
  const [isOverInteractive, setIsOverInteractive] = useState(false)

  useEffect(() => {
    function updateCursor(event) {
      if (event.pointerType !== 'mouse') {
        setPosition(null)
        return
      }

      const target = event.target instanceof Element ? event.target : null
      const isEditable = Boolean(target?.closest('input, textarea, [contenteditable="true"]'))
      setPosition({ x: event.clientX, y: event.clientY })
      setIsOverEditable(isEditable)
      setIsOverInteractive(!isEditable && Boolean(target?.closest(interactiveControlSelector)))
    }

    function hideCursor(event) {
      if (!event.relatedTarget) setPosition(null)
    }

    window.addEventListener('pointermove', updateCursor)
    window.addEventListener('pointerout', hideCursor)
    return () => {
      window.removeEventListener('pointermove', updateCursor)
      window.removeEventListener('pointerout', hideCursor)
    }
  }, [])

  if (!position || isOverEditable) return null

  return (
    <span
      className={`custom-cursor${isOverInteractive ? ' custom-cursor-interactive' : ''}`}
      style={{ left: position.x, top: position.y }}
      aria-hidden="true"
    >
      {isOverInteractive && <Plus className="custom-cursor-plus" size={20} strokeWidth={2.5} />}
    </span>
  )
}

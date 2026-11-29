import { Fragment, useEffect, useRef, useState } from 'react'
import { Icon } from './survey-icon'
import s from './survey.module.css'

export type Option = { value: string; label: string; group?: string; icon?: string | null }

export function Dropdown({ id, label, options, value, placeholder, language, onChange }: {
  id: string; label: string; options: Option[]; value: string; placeholder?: string; language?: boolean; onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const selected = options.find(option => option.value === value)

  useEffect(() => {
    if (!open || !root.current) return
    const initial = root.current.querySelector<HTMLElement>('[aria-selected="true"]') || root.current.querySelector<HTMLElement>('[role="option"]')
    initial?.focus({ preventScroll: true })
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return <div ref={root} className={language ? s.language : s.dropdown}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <button ref={trigger} id={id} type="button" className={s.trigger} aria-haspopup="listbox" aria-expanded={open}
      aria-controls={open ? id + '-list' : undefined} aria-label={label + (selected ? ' · ' + selected.label : '')}
      onClick={() => setOpen(!open)} onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true) }
      }}>
      {language && <Icon name="globe" />}<span className={selected ? undefined : s.placeholder}>{selected?.label ?? placeholder}</span><Icon name="chevronDown" />
    </button>
    {open && <div className={s.menu} id={id + '-list'} role="listbox" aria-label={label} onKeyDown={event => {
      const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'))
      const i = items.indexOf(document.activeElement as HTMLButtonElement)
      if (event.key === 'Escape') { event.preventDefault(); trigger.current?.focus(); setOpen(false) }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        items[(i + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
      }
    }}>{options.map((option, i) => <Fragment key={option.value}>
      {option.group && option.group !== options[i - 1]?.group && <div className={s.groupLabel} role="presentation">{option.group}</div>}
      <button type="button" role="option" tabIndex={-1} lang={language ? option.value : undefined}
        aria-selected={option.value === value} onClick={() => {
          trigger.current?.focus(); setOpen(false); onChange(option.value)
        }}>{option.label}{option.value === value && <Icon name="check" />}</button>
    </Fragment>)}</div>}
  </div>
}

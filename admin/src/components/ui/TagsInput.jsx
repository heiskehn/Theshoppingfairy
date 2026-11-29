import { useState } from 'react'
import { X } from 'lucide-react'

export default function TagsInput({ value = [], onChange, placeholder = 'Type and press Enter' }) {
  const [input, setInput] = useState('')

  const add = () => {
    const val = input.trim()
    if (val && !value.includes(val)) onChange([...value, val])
    setInput('')
  }

  const remove = (tag) => onChange(value.filter(t => t !== tag))

  return (
    <div className="tags-wrap" onClick={e => e.currentTarget.querySelector('input')?.focus()}>
      {value.map(tag => (
        <span key={tag} className="tag">
          {tag}
          <button type="button" onClick={() => remove(tag)}><X size={10} /></button>
        </span>
      ))}
      <input
        className="tags-input"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
        onBlur={add}
        placeholder={value.length === 0 ? placeholder : ''}
      />
    </div>
  )
}

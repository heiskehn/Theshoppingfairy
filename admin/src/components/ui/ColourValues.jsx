import { colorHex, swatchBackground } from '../../utils/colors'

// Lets staff set the dot shown to customers for each colour name.
export default function ColourValues({ colours, swatches, onChange }) {
  if (!colours.length) return null
  return (
    <div className="form-group">
      <label className="form-label">Colour dots shown to customers</label>
      <div className="colour-values">
        {colours.map(name => (
          <label key={name} className="colour-value">
            <input type="color" value={colorHex(name, swatches) || '#cccccc'} onChange={e => onChange({ ...swatches, [name]: e.target.value })} />
            <span>{name}{!swatchBackground(name, swatches) && <em> (pick a colour)</em>}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

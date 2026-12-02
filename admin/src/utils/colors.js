// Shared colour names -> display values. A value picked in the admin always wins.
const NAMED = {
  black: '#111111', white: '#ffffff', cream: '#f3e9d2', ivory: '#fffff0', beige: '#e8dcc4',
  nude: '#d4a88e', tan: '#d2b48c', brown: '#7b4b2a', chocolate: '#5c3a21', grey: '#9e9e9e',
  gray: '#9e9e9e', silver: '#c0c0c0', gold: '#d4af37', 'rose gold': '#b76e79',
  pink: '#f4a6b8', 'dusty rose': '#c9929a', red: '#c62828', burgundy: '#800020', wine: '#722f37',
  orange: '#ef6c00', yellow: '#f6d04d', mustard: '#d4a017', green: '#2e7d32',
  'sage green': '#9caf88', olive: '#708238', blue: '#1e63b5', navy: '#1f2a56',
  'sky blue': '#87ceeb', purple: '#6a3d9a', lilac: '#c8a2c8',
}

export const colorHex = (name, swatches) =>
  swatches?.[name] || NAMED[String(name).trim().toLowerCase()] || null

// CSS background for a colour dot, or null when the colour is unknown.
// "Gold/Brown" becomes a two-tone dot.
export const swatchBackground = (name, swatches) => {
  const hex = colorHex(name, swatches)
  if (hex) return hex
  const parts = String(name).split('/').map(part => colorHex(part.trim()))
  return parts.length === 2 && parts.every(Boolean)
    ? `linear-gradient(135deg, ${parts[0]} 50%, ${parts[1]} 50%)`
    : null
}

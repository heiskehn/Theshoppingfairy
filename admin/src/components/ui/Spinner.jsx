export default function Spinner({ text = 'Loading...' }) {
  return (
    <div className="loading-screen">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  )
}

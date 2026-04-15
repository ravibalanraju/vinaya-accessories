function QuantitySelector({ quantity, onChange, min = 1, max = 10 }) {
  return (
    <div className="quantity-selector" aria-label="Quantity selector">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
      >
        -
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
      >
        +
      </button>
    </div>
  )
}

export default QuantitySelector

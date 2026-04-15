function useCartTotals(items) {
  let subtotal = 0
  let itemCount = 0

  items.forEach((item) => {
    subtotal += item.price * item.quantity
    itemCount += item.quantity
  })

  return { subtotal, itemCount }
}

export default useCartTotals

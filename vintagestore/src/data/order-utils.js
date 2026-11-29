export function createOrderReceipt(cartItems, paymentMethod) {
  const createdAt = new Date().toISOString();
  const orderNumber = `VS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;
  const items = cartItems.map((item) => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    color: item.color,
    size: item.size,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: item.unitPrice * item.quantity,
  }));

  return {
    orderNumber,
    createdAt,
    date: new Date(createdAt).toLocaleString(),
    paymentMethod,
    items,
    total: items.reduce((sum, item) => sum + item.total, 0),
  };
}

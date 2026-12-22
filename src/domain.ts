export const name = "RoProfit";
export const roles = ["Cliente", "Operação"];
export const actions = ["order", "pay", "cancel", "restock", "deliver"];
export const fields = {
  sku: { type: "integer", minimum: 0, maximum: 2 },
  qty: { type: "integer", minimum: 1, maximum: 50 },
  orderId: { type: "integer", minimum: 1 },
};
export const example = {
  action: "order",
  role: roles[0],
  rev: 0,
  sku: 0,
  qty: 2,
};
type Order = {
  id: number;
  sku: number;
  qty: number;
  total: number;
  cost: number;
  status: "Reservado" | "Pago" | "Cancelado" | "Entregue";
};
export function initial() {
  return {
    products: [
      { title: "Pacote Aurora", stock: 12, price: 2990, cost: 1720 },
      { title: "Pacote Eclipse", stock: 8, price: 5490, cost: 3140 },
      { title: "Pacote Cosmos", stock: 5, price: 8990, cost: 5210 },
    ],
    orders: [] as Order[],
  };
}
export function estimate(revenue: number, cost: number, rate: number) {
  const fee = Math.round((revenue * rate) / 100);
  return { fee, net: revenue - cost - fee };
}
export function apply(
  current: ReturnType<typeof initial>,
  cmd: {
    action: string;
    role: string;
    sku?: number;
    qty?: number;
    orderId?: number;
  },
) {
  const s = structuredClone(current);
  const { action, role, sku, qty, orderId } = cmd;
  if (
    !actions.includes(action) ||
    role !== roles[["deliver", "restock"].includes(action) ? 1 : 0]
  )
    throw Error("Ação não permitida para este perfil.");
  if (action === "order" || action === "restock") {
    const p = s.products[sku ?? -1];
    if (
      !Number.isInteger(sku) ||
      !p ||
      !qty ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 50
    )
      throw Error("Escolha um produto e uma quantidade entre 1 e 50.");
    if (action === "restock") {
      p.stock += qty;
      return s;
    }
    if (p.stock < qty) throw Error("Quantidade acima do estoque disponível.");
    p.stock -= qty;
    s.orders.unshift({
      id: s.orders.length + 1,
      sku: sku!,
      qty,
      total: qty * p.price,
      cost: qty * p.cost,
      status: "Reservado",
    });
  } else {
    const order = s.orders.find((o) => o.id === orderId);
    if (
      !order ||
      order.status !== (action === "deliver" ? "Pago" : "Reservado")
    )
      throw Error("Pedido indisponível para esta ação.");
    if (action === "cancel") {
      s.products[order.sku].stock += order.qty;
      order.status = "Cancelado";
    }
    if (action === "deliver") order.status = "Entregue";
    if (action === "pay") order.status = "Pago";
  }
  return s;
}

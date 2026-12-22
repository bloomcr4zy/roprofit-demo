import test from "node:test";
import assert from "node:assert/strict";
import { initial, apply, example, estimate, roles } from "./domain.ts";
const reserved = apply(initial(), example);
test("reserva e cancelamento devolvem o estoque uma vez", () => {
  assert.equal(reserved.products[0].stock, 10);
  const cmd = { role: roles[0], action: "cancel", orderId: 1 };
  const s = apply(reserved, cmd);
  assert.equal(s.products[0].stock, 12);
  assert.throws(() => apply(s, cmd));
});
test("estoque e perfis", () => {
  for (const qty of [-1, 0, 1.2, 13])
    assert.throws(() => apply(initial(), { ...example, qty }));
  assert.throws(() => apply(initial(), { ...example, action: "restock" }));
  assert.equal(
    apply(initial(), { ...example, action: "restock", role: roles[1] })
      .products[0].stock,
    14,
  );
});
test("entrega depende do pagamento e da operação", () => {
  const pay = { role: roles[0], action: "pay", orderId: 1 };
  const deliver = { role: roles[1], action: "deliver", orderId: 1 };
  assert.throws(() => apply(reserved, deliver));
  const paid = apply(reserved, pay);
  assert.throws(() => apply(paid, pay));
  assert.throws(() => apply(paid, { ...deliver, role: roles[0] }));
  assert.equal(apply(paid, deliver).orders[0].status, "Entregue");
});
test("taxa em centavos", () =>
  assert.deepEqual(estimate(2990, 1720, 5), { fee: 150, net: 1120 }));

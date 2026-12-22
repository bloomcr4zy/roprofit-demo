import { useState } from "react";
import { estimate, roles } from "./domain.ts";
import { money, type Props } from "./ui.tsx";
export default function Screen({ data: s, role, send }: Props) {
  const [sku, select] = useState(0),
    [qty, set] = useState(1),
    [rate, fee] = useState(5);
  const admin = role === roles[1],
    p = s.products[sku],
    q = Number.isInteger(qty) && qty > 0 && qty <= 50 ? qty : 0;
  const sim = estimate(p.price * q, p.cost * q, rate);
  const paid = s.orders.filter((o) => ["Pago", "Entregue"].includes(o.status));
  return (
    <>
      <h1>{admin ? "Painel de operação" : "Loja de pacotes digitais"}</h1>
      <p>
        {admin
          ? "Atualize o estoque, estime a margem e entregue os pedidos pagos."
          : "Reserve um pacote, simule o Pix e mude para Operação para concluir a entrega."}
      </p>
      <section>
        <article>
          <h2>{admin ? "Estoque e simulação" : "Seu pedido"}</h2>
          <label>
            Produto
            <select value={sku} onChange={(e) => select(+e.target.value)}>
              {s.products.map((p, i) => (
                <option key={i} value={i}>
                  {p.title} • {p.stock} disponíveis
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantidade
            <input
              type="number"
              min="1"
              max="50"
              value={qty || ""}
              onChange={(e) => set(Number(e.target.value))}
            />
          </label>
          <div className="row">
            Preço unitário<span>{money(p.price)}</span>
          </div>
          {admin ? (
            <>
              <label>
                Taxa estimada: {rate}%
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={rate}
                  onChange={(e) => fee(+e.target.value)}
                />
              </label>
              <div className="row">
                Custo do lote<span>{money(p.cost * q)}</span>
              </div>
              <div className="row">
                Taxas<span>{money(sim.fee)}</span>
              </div>
              <small>LUCRO ESTIMADO</small>
              <b className="price">{money(sim.net)}</b>
              <button
                onClick={() => send("restock", { sku, qty })}
                disabled={!q}
              >
                Adicionar {q} ao estoque
              </button>
            </>
          ) : (
            <>
              <small>TOTAL</small>
              <b className="price">{money(p.price * q)}</b>
              <button
                disabled={!q || q > p.stock}
                onClick={() => send("order", { sku, qty })}
              >
                {q > p.stock ? "Estoque insuficiente" : "Reservar pedido"}
              </button>
            </>
          )}
        </article>
        <article>
          {admin && (
            <>
              <small>VENDAS PAGAS</small>
              <b className="price">
                {money(paid.reduce((sum, o) => sum + o.total, 0))}
              </b>
            </>
          )}
          <h2>Pedidos ({s.orders.length})</h2>
          {!s.orders.length && <p>As reservas do cliente aparecerão aqui.</p>}
          {s.orders.map((o) => (
            <div key={o.id}>
              <div className="row">
                <strong>
                  #{o.id} {s.products[o.sku].title}
                </strong>
                <b>{o.status}</b>
              </div>
              {o.qty} un. • {money(o.total)}
              <div className="actions">
                {!admin && o.status === "Reservado" && (
                  <>
                    <button onClick={() => send("pay", { orderId: o.id })}>
                      Simular Pix
                    </button>
                    <button
                      className="light"
                      onClick={() => send("cancel", { orderId: o.id })}
                    >
                      Cancelar
                    </button>
                  </>
                )}
                {admin && o.status === "Pago" && (
                  <button onClick={() => send("deliver", { orderId: o.id })}>
                    Entregar pedido
                  </button>
                )}
              </div>
            </div>
          ))}
        </article>
      </section>
    </>
  );
}

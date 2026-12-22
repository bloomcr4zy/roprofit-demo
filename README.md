# RoProfit — demonstração interativa

**[Experimentar no navegador](https://bloomcr4zy.github.io/roprofit-demo/)** · [Regras de negócio](src/domain.ts) · [Testes](src/domain.test.ts) · [Vitrine original](#vitrine)

Experimente a loja e a operação com três produtos fictícios. Os preços, os custos e as taxas são exemplos.

1. Como **Cliente**, escolha o produto e reserve uma quantidade. Cancele para devolver o estoque ou simule o Pix.
2. Em **Operação**, entregue pedidos pagos, acompanhe as vendas e reponha unidades.
3. Ajuste a taxa no simulador. O lucro estimado é a receita do lote menos os custos e as taxas arredondadas em centavos.

Não há entrega de ativos, conexão com o Roblox, programa de fidelidade nem pagamentos reais na demo.

## Como funciona

O GitHub Pages executa as regras no navegador e salva o cenário apenas na aba atual. A versão local usa a mesma interface React e as mesmas regras TypeScript com API Node.js, Fastify e PostgreSQL. Os perfis são uma simulação de papéis, sem autenticação real. Use apenas dados inventados. Não exponha a API local à internet.

```mermaid
flowchart LR
  UI[React] -->|Pages| Local[Regras na aba]
  UI -->|Local| API[Fastify]
  API --> Regras[Domínio TypeScript]
  Regras --> PG[(PostgreSQL)]
```

## Executar localmente

Com Docker Compose, rode `docker compose up --build` e acesse [a aplicação](http://localhost:3000) ou [Swagger UI](http://localhost:3000/docs/). Encerre com `docker compose down`.

Com Node.js 24, o modo padrão usa PostgreSQL em memória via PGlite. Reiniciar o servidor limpa os cenários. Para PostgreSQL externo, configure `DATABASE_URL` para um banco de testes.

```sh
npm ci
npm run check
npm test
npm run build
npm start
```

## API

1. `POST /api/sessions` sem corpo cria o cenário e retorna `id`, `rev` e `data`.
2. `GET /api/sessions/{id}` consulta o estado.
3. `POST /api/sessions/{id}/actions` recebe `rev`, `action`, `role` e os campos da operação. Use o nome completo do perfil conforme o [exemplo](src/domain.ts) ou [OpenAPI](http://localhost:3000/docs/json).

| Ação | Perfil | Dados ou condição |
| --- | --- | --- |
| order | Cliente | sku (0 a 2), qty (1 a 50) |
| pay ou cancel | Cliente | orderId de reserva pendente |
| deliver | Operação | orderId de pedido pago |
| restock | Operação | sku (0 a 2), qty (1 a 50) |

Cada cenário é um registro JSONB. A escrita compara a revisão na mesma instrução SQL que atualiza os dados. Duas ações concorrentes na mesma revisão resultam em um único sucesso. Em caso de conflito (409), consulte novamente o cenário. Outros erros incluem corpo inválido (400), cenário inexistente (404) e regra de negócio violada (422).

O [workflow](.github/workflows/pages.yml) verifica os tipos, testa a API contra PostgreSQL 16 e publica apenas o frontend no Pages. Para gerar esse frontend use `npm run build -- --pages`.

## Vitrine

As funcionalidades e imagens a seguir documentam o produto original. A implementação aberta acima é independente e usa apenas dados fictícios.


Loja de Robux com pagamento por Pix, programa de fidelidade (RP Coins), central de ajuda e painel de operação.

As capturas desta seção são do sistema original, cujo código continua privado.

![Topo do site com a calculadora de preço](screenshots/01-home-hero-desktop.png)

## O que tem no projeto

- **Compra em três passos.** Quantidade, usuário Roblox (conferido antes de pagar) e Pix. O preço aparece logo na primeira tela.
- **Pagamento por Pix.** QR Code e código copia e cola, com confirmação automática e acompanhamento do pedido.
- **RP Coins.** Cada compra rende coins, que podem ser trocadas por Robux ou títulos. As coins valem 15 dias e o vencimento aparece no extrato.
- **Perfil do cliente.** Nível com emblemas 3D, histórico de pedidos com "comprar de novo", contas Roblox salvas, segurança e aparelhos conectados.
- **Central de ajuda.** Busca instantânea, perguntas por assunto e chamados com a equipe.
- **Painel administrativo.** Fila de entrega, vendas, clientes, ciclos, RP Coins, suporte e simulador, com busca rápida (⌘K).

## Telas

### Site

| | |
|---|---|
| ![Como funciona](screenshots/02-home-como-funciona.png) | ![Garantias](screenshots/03-home-garantias.png) |
| ![Pagamento por Pix](screenshots/04-home-pix.png) | ![Suporte](screenshots/05-home-suporte.png) |
| ![Checkout](screenshots/07-checkout.png) | ![Página não encontrada](screenshots/09-404.png) |

### Área do cliente

| | |
|---|---|
| ![Perfil](screenshots/10-perfil.png) | ![Seções do perfil](screenshots/11-perfil-secoes.png) |
| ![Loja de Coins](screenshots/13-loja-coins.png) | ![Central de ajuda](screenshots/14-central-de-ajuda.png) |

### Painel administrativo

| | |
|---|---|
| ![Visão geral](screenshots/15-admin-visao-geral.png) | ![Clientes](screenshots/16-admin-clientes.png) |
| ![Simulador](screenshots/17-admin-simulador.png) | |

### Celular

| | | | |
|---|---|---|---|
| ![Topo no celular](screenshots/06-home-hero-mobile.png) | ![Checkout no celular](screenshots/08-checkout-mobile.png) | ![Perfil no celular](screenshots/12-perfil-mobile.png) | ![Painel no celular](screenshots/18-admin-mobile.png) |

Os dados nas telas são de exemplo.

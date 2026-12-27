# Inventory ledger

Apply stock movements once, even when a checkout device resends an event.

**Project** · Bangla Express POS &nbsp; / &nbsp; **Runtime** · Node.js 20+ &nbsp; / &nbsp; **Dependencies** · None

A till sells three items and briefly loses its network connection. When it reconnects, the same sale arrives twice. Decreasing stock twice would make the next stock count wrong. This example shows how an event ID and an atomic batch handle retries and exchanges.

## Follow the example

```mermaid
flowchart LR
    A["Sale or return"] --> B{"Seen this ID?"}
    B -->|Yes| C["Check original movement"]
    B -->|No| D["Validate stock"]
    D --> E["Commit batch"]
```

```text
sale-1 => 7 pens remaining
sale-1 => 7 pens remaining
return-1 => 8 pens remaining
```

## Run locally

```sh
git clone https://github.com/tanvirsiyamm/inventory-ledger-demo.git
cd inventory-ledger-demo
node index.js
node --test index.test.js
```

## Design decisions

The ledger copies both maps before applying a batch. A rejected second movement therefore leaves the original state intact. A repeated ID is safe only when the item and quantity also match.

Copying maps costs memory proportional to the ledger size. A persistent implementation can use a database transaction and a unique event key to handle concurrent devices.

[Read the implementation](index.js) · [Explore the tests](index.test.js) · [More projects](https://github.com/tanvirsiyamm)

---

This small, standalone demonstration uses fictional data and was prepared with AI assistance for my portfolio. The full application and its operational data stay private.

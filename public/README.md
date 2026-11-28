# Gas Gauge — Smart Stand. Safer Home.

A sleek, modern, full-stack **product advertising and storefront website** for **Gas Gauge**, showcasing the smart LPG stand and how it pairs seamlessly with your existing Gas Gauge mobile app.

## Folder Structure

```text
gas-gauge/
├── server.js               # Node.js HTTP server, REST API & static file server
├── package.json            # Start & test scripts
├── data/
│   └── db.json             # Persistent JSON database (products, orders, inquiries, subscribers)
├── public/
│   ├── index.html          # Product advertising site, 360° gallery, app showcase & store
│   ├── css/
│   │   └── styles.css      # Responsive luxury dark-hardware theme (mobile, tablet, desktop)
│   ├── js/
│   │   ├── app.js          # Shared API helpers, cart state & toast notifications
│   │   └── home.js         # Gallery switcher, estimator, cart/checkout, tracker & forms
│   └── images/
│       ├── gas-gauge-hero.jpg
│       └── gas-gauge-angles.jpg
└── tests/
    └── verify.js           # Automated full-stack verification suite
```

## How to Run

1. Open a terminal inside the `gas-gauge` folder.
2. Start the server (no `npm install` needed — zero external dependencies):
   ```bash
   node server.js
   ```
3. Open **http://localhost:3000** in your browser.

## How to Run Tests

```bash
node tests/verify.js
```

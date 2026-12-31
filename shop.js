const express = require("express");
const app = express();
app.use(express.json());             // lets the shop read JSON messages

let balance = 0;                     // money received so far
const seen = new Set();              // IDs already counted

app.post("/webhook", (req, res) => {
  if (seen.has(req.body.id)) {
    return res.json({ received: true, duplicate: true });
  }
  seen.add(req.body.id);             // remember the ID
  balance = balance + req.body.amount;
  res.json({ received: true });
});

app.get("/balance", (req, res) => {  // shows the current balance
  res.json({ balance: balance });
});

app.listen(3000, () => {
  console.log("Shop is running");
});
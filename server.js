const express = require("express");
const app = express();
app.use(express.json());
app.use(express.static("public"));   // serves your web page

const allowed = (process.env.ALLOWED_HOSTS || "localhost:3000").split(",");

function isAllowed(address) {
  try {
    return allowed.includes(new URL(address).host);
  } catch {
    return false;                    // not a real web address
  }
}

async function getBalance(url) {
  const response = await fetch(url, { redirect: "error" });
  const data = await response.json();
  return data.balance;
}

app.post("/run-test", async (req, res) => {
  const { webhookUrl, balanceUrl } = req.body;
    if (!isAllowed(webhookUrl) || !isAllowed(balanceUrl)) {
    return res.json({ result: "BLOCKED: this address is not allowed" });
  }
  const event = { id: "evt_" + Date.now(), amount: 500 }; // new ID each test
  const message = {
    method: "POST",
    redirect: "error",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  };

  try {
    const before = await getBalance(balanceUrl);
    await fetch(webhookUrl, message);
    await fetch(webhookUrl, message);  // the duplicate
    const added = (await getBalance(balanceUrl)) - before;

    let result = "UNCLEAR: balance changed by " + added;
    if (added === 500) result = "PASS: counted once";
    if (added === 1000) result = "FAIL: counted twice";
    res.json({ result });
  } catch (error) {
    res.json({ result: "ERROR: check the addresses and that the shop is running" });
  }
});

app.listen(4000, "127.0.0.1", () => console.log("Tester on port 4000"));
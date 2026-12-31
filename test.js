const URL = "http://localhost:3000";           // where the shop lives
const event = { id: "evt_1", amount: 500 };    // one payment of 500

async function send() {
  await fetch(URL + "/webhook", {              // send it to the shop
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),               // turn the object into JSON text
  });
}

async function run() {
  await send();                                // first delivery
  await send();                                // the same message again

  const response = await fetch(URL + "/balance");
  const data = await response.json();
  console.log("Balance is " + data.balance);

  if (data.balance === 500) {
    console.log("PASS");
  } else {
    console.log("FAIL: the payment was counted twice");
  }
}

run();
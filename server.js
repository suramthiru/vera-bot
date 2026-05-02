import express from "express";
import { saveContext, getMerchant, getCustomer } from "./store.js";
import { compose } from "./composer.js";

const app = express();
app.use(express.json());

app.get("/v1/healthz", (req, res) => res.json({ status: "ok" }));

app.get("/v1/metadata", (req, res) => {
  res.json({
    name: "Elite Vera Engine",
    version: "3.0",
    deterministic: true
  });
});

app.post("/v1/context", (req, res) => {
  const { scope, context_id, payload } = req.body;
  saveContext(scope, context_id, payload);

  res.json({
    accepted: true,
    ack_id: "ack_" + Date.now(),
    stored_at: new Date().toISOString()
  });
});

app.post("/v1/tick", (req, res) => {
  const { merchant_id, category, trigger, customer_id } = req.body;

  const merchant = getMerchant(merchant_id);
  const customer = customer_id ? getCustomer(customer_id) : null;

  const result = compose(category, merchant, trigger, customer);

  res.json(result);
});

app.post("/v1/reply", (req, res) => {
  const { message } = req.body;

  let reply = "Got it 👍";

  if (/yes/i.test(message)) {
    reply = "Done 🚀 Campaign launched successfully.";
  } else if (/no/i.test(message)) {
    reply = "No worries 👍 I can suggest better options.";
  } else if (/price/i.test(message)) {
    reply = "Pricing is optimized based on demand and category.";
  }

  res.json({ reply });
});

app.listen(3000, () => console.log("🚀 Elite Vera running"));
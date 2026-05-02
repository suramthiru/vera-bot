import express from "express";
import { saveContext, getMerchant, getCustomer } from "./store.js";
import { compose } from "./composer.js";

const app = express();
app.use(express.json());

// health
app.get("/v1/healthz", (req, res) => res.json({ status: "ok" }));

// metadata
app.get("/v1/metadata", (req, res) => {
  res.json({
    name: "Elite Vera Engine",
    version: "3.1",
    deterministic: true
  });
});

// context
app.post("/v1/context", (req, res) => {
  const { scope, context_id, payload } = req.body;

  if (!scope || !context_id || !payload) {
    return res.json({ accepted: false, error: "Invalid context input" });
  }

  saveContext(scope, context_id, payload);

  res.json({
    accepted: true,
    ack_id: "ack_" + Date.now(),
    stored_at: new Date().toISOString()
  });
});

// tick
app.post("/v1/tick", (req, res) => {
  const { merchant_id, category, trigger, customer_id } = req.body;

  if (!trigger || !category) {
    return res.json({
      message: "Missing required inputs to generate recommendation.",
      cta: "Retry",
      send_as: "vera_assistant",
      suppression_key: "invalid_input",
      rationale: "Invalid request"
    });
  }

  const merchant = getMerchant(merchant_id);

  if (!merchant) {
    return res.json({
      message: "I need merchant data before suggesting actions. Please sync your store details.",
      cta: "Sync data",
      send_as: "vera_assistant",
      suppression_key: "missing_merchant",
      rationale: "No merchant context available"
    });
  }

  const customer = customer_id ? getCustomer(customer_id) : null;

  const result = compose(category, merchant, trigger, customer);

  res.json(result);
});

// reply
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

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
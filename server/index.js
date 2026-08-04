const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Stripe = require("stripe");

const app = express();
const PORT = Number(process.env.PORT || 4242);
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";
const BATHROOM_BLUEPRINT_PRICE_ID = process.env.BATHROOM_BLUEPRINT_PRICE_ID || "";
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL || "support@homeestimateiq.com";

if (!STRIPE_SECRET_KEY) {
  console.warn("[warn] STRIPE_SECRET_KEY is not set. Checkout routes will fail until configured.");
}
if (!BATHROOM_BLUEPRINT_PRICE_ID) {
  console.warn("[warn] BATHROOM_BLUEPRINT_PRICE_ID is not set. Checkout routes will fail until configured.");
}

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const PROJECT_ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(__dirname, "data");
const ENTITLEMENTS_PATH = path.join(DATA_DIR, "entitlements.json");
const PREMIUM_REPORT_PATH = path.join(__dirname, "protected", "bathroom-remodel-blueprint-premium.html");

const PRODUCT_KEYS = {
  bathroom_blueprint: {
    name: "Bathroom Remodel Blueprint",
    filePath: PREMIUM_REPORT_PATH,
    priceId: BATHROOM_BLUEPRINT_PRICE_ID
  }
};

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(ENTITLEMENTS_PATH)) {
  fs.writeFileSync(ENTITLEMENTS_PATH, JSON.stringify({ purchases: [] }, null, 2));
}

function readEntitlements() {
  const raw = fs.readFileSync(ENTITLEMENTS_PATH, "utf8");
  return JSON.parse(raw);
}

function writeEntitlements(data) {
  fs.writeFileSync(ENTITLEMENTS_PATH, JSON.stringify(data, null, 2));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

function setAccessCookie(res, token) {
  const cookieValue = encodeURIComponent(token);
  const maxAgeSeconds = 60 * 60 * 24 * 30;
  res.setHeader(
    "Set-Cookie",
    `hiq_access_token=${cookieValue}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}`
  );
}

function clearAccessCookie(res) {
  res.setHeader(
    "Set-Cookie",
    "hiq_access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
  );
}

function findPurchaseByToken(token) {
  if (!token) return null;
  const store = readEntitlements();
  return store.purchases.find((p) => p.accessToken === token) || null;
}

function hasPurchased(email, productKey) {
  const normalized = normalizeEmail(email);
  const store = readEntitlements();
  return store.purchases.some(
    (p) => p.email === normalized && p.productKey === productKey && p.status === "active"
  );
}

function upsertPurchase({
  email,
  productKey,
  stripeSessionId,
  stripeCustomerId,
  stripePaymentIntentId,
  amountTotal,
  currency
}) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  const store = readEntitlements();
  const nowIso = new Date().toISOString();

  const existing = store.purchases.find(
    (p) => p.email === normalized && p.productKey === productKey && p.status === "active"
  );

  if (existing) {
    existing.updatedAt = nowIso;
    existing.stripeSessionId = stripeSessionId || existing.stripeSessionId;
    existing.stripeCustomerId = stripeCustomerId || existing.stripeCustomerId;
    existing.stripePaymentIntentId = stripePaymentIntentId || existing.stripePaymentIntentId;
    existing.amountTotal = amountTotal || existing.amountTotal;
    existing.currency = currency || existing.currency;
    if (!existing.accessToken) {
      existing.accessToken = createToken();
    }
    writeEntitlements(store);
    return existing;
  }

  const purchase = {
    id: crypto.randomUUID(),
    email: normalized,
    productKey,
    status: "active",
    createdAt: nowIso,
    updatedAt: nowIso,
    stripeSessionId: stripeSessionId || null,
    stripeCustomerId: stripeCustomerId || null,
    stripePaymentIntentId: stripePaymentIntentId || null,
    amountTotal: amountTotal || null,
    currency: currency || null,
    accessToken: createToken()
  };

  store.purchases.push(purchase);
  writeEntitlements(store);
  return purchase;
}

async function recoverPurchaseFromStripe(email, productKey) {
  if (!stripe) return null;

  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  const trySession = (session, fallbackCustomerId = null) => {
    if (!session) return null;

    if (session.status !== "complete" && session.payment_status !== "paid") {
      return null;
    }

    const sessionProductKey = session.metadata?.productKey || productKey;
    if (sessionProductKey !== productKey) {
      return null;
    }

    const sessionEmail = normalizeEmail(session.customer_details?.email || session.customer_email || "");
    if (sessionEmail !== normalized) {
      return null;
    }

    return upsertPurchase({
      email: normalized,
      productKey,
      stripeSessionId: session.id,
      stripeCustomerId: session.customer || fallbackCustomerId || null,
      stripePaymentIntentId: session.payment_intent || null,
      amountTotal: session.amount_total || null,
      currency: session.currency || null
    });
  };

  const customers = await stripe.customers.list({ email: normalized, limit: 10 });
  for (const customer of customers?.data || []) {
    const sessions = await stripe.checkout.sessions.list({ customer: customer.id, limit: 50 });
    for (const session of sessions.data || []) {
      const recovered = trySession(session, customer.id);
      if (recovered) return recovered;
    }
  }

  // Some purchases come from payment links and may not have a persisted customer.
  // Scan a broader set of recent sessions and match by email + product metadata.
  const recentSessions = await stripe.checkout.sessions.list({ limit: 100 });
  for (const session of recentSessions.data || []) {
    const recovered = trySession(session, null);
    if (recovered) return recovered;
  }

  return null;
}

app.use(express.static(PROJECT_ROOT));

// Public checkout page
app.get("/buy/bathroom-blueprint", (_req, res) => {
  const filePath = path.join(PROJECT_ROOT, "buy-bathroom-blueprint.html");
  res.sendFile(filePath);
});

app.use("/api", express.json());

// Create Stripe checkout session
app.post("/api/checkout/create-session", async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured." });
    }

    const { email, productKey } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const selectedProductKey = productKey || "bathroom_blueprint";
    const product = PRODUCT_KEYS[selectedProductKey];

    if (!product) {
      return res.status(400).json({ error: "Unknown product." });
    }
    if (!product.priceId) {
      return res.status(500).json({ error: "Product price id is not configured." });
    }
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return res.status(400).json({ error: "A valid email is required." });
    }

    if (hasPurchased(normalizedEmail, selectedProductKey)) {
      return res.status(409).json({
        error: "This email already has access.",
        alreadyPurchased: true,
        redirectUrl: `${BASE_URL}/premium/login?product=${selectedProductKey}`
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: normalizedEmail,
      line_items: [
        {
          price: product.priceId,
          quantity: 1
        }
      ],
      metadata: {
        productKey: selectedProductKey
      },
      success_url: `${BASE_URL}/purchase/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/buy/bathroom-blueprint?canceled=true`
    });

    return res.json({ url: session.url });
  } catch (error) {
    console.error("[checkout.create-session]", error);
    return res.status(500).json({ error: "Could not start checkout." });
  }
});

// Stripe webhook (raw body required)
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      if (!stripe || !STRIPE_WEBHOOK_SECRET) {
        return res.status(500).send("Stripe webhook is not configured.");
      }

      const signature = req.headers["stripe-signature"];
      let event;

      try {
        event = stripe.webhooks.constructEvent(req.body, signature, STRIPE_WEBHOOK_SECRET);
      } catch (err) {
        console.error("[stripe.webhook.signature]", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const productKey = session.metadata?.productKey || "bathroom_blueprint";
        const email = normalizeEmail(session.customer_details?.email || session.customer_email);

        if (!email) {
          console.warn("[stripe.webhook] Missing customer email for session", session.id);
          return res.json({ received: true, warning: "missing email" });
        }

        upsertPurchase({
          email,
          productKey,
          stripeSessionId: session.id,
          stripeCustomerId: session.customer || null,
          stripePaymentIntentId: session.payment_intent || null,
          amountTotal: session.amount_total || null,
          currency: session.currency || null
        });
      }

      return res.json({ received: true });
    } catch (error) {
      console.error("[stripe.webhook]", error);
      return res.status(500).send("Webhook processing failed.");
    }
  }
);

// Success page resolves entitlement and sets token cookie
app.get("/purchase/success", async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).send("Stripe is not configured.");
    }

    const sessionId = String(req.query.session_id || "").trim();
    if (!sessionId) {
      return res.status(400).send("Missing session id.");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const productKey = session.metadata?.productKey || "bathroom_blueprint";
    const email = normalizeEmail(session.customer_details?.email || session.customer_email);

    if (!email) {
      return res.status(400).send("Missing email on checkout session.");
    }

    const purchase = upsertPurchase({
      email,
      productKey,
      stripeSessionId: session.id,
      stripeCustomerId: session.customer || null,
      stripePaymentIntentId: session.payment_intent || null,
      amountTotal: session.amount_total || null,
      currency: session.currency || null
    });

    if (!purchase) {
      return res.status(500).send("Could not activate purchase.");
    }

    setAccessCookie(res, purchase.accessToken);

    const filePath = path.join(PROJECT_ROOT, "purchase-success.html");
    return res.sendFile(filePath);
  } catch (error) {
    console.error("[purchase.success]", error);
    return res.status(500).send("Could not finalize purchase.");
  }
});

// Minimal cookie parser (avoid external dependency)
app.use((req, _res, next) => {
  const raw = req.headers.cookie || "";
  const cookies = {};
  raw.split(";").forEach((entry) => {
    const idx = entry.indexOf("=");
    if (idx === -1) return;
    const key = entry.slice(0, idx).trim();
    const value = decodeURIComponent(entry.slice(idx + 1).trim());
    if (key) cookies[key] = value;
  });
  req.cookies = cookies;
  next();
});

// Login form for owners who already purchased
app.get("/premium/login", (_req, res) => {
  return res.sendFile(path.join(PROJECT_ROOT, "premium-login.html"));
});

app.post("/api/premium/login", async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const productKey = String(req.body?.productKey || "bathroom_blueprint").trim();

  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const store = readEntitlements();
  let purchase = store.purchases.find(
    (p) => p.email === email && p.productKey === productKey && p.status === "active"
  );

  if (!purchase) {
    try {
      purchase = await recoverPurchaseFromStripe(email, productKey);
    } catch (error) {
      console.error("[premium.login.recover]", error);
    }
  }

  if (!purchase) {
    return res.status(404).json({
      error: "No purchase found for this email yet.",
      support: SUPPORT_EMAIL
    });
  }

  setAccessCookie(res, purchase.accessToken);

  return res.json({ redirectUrl: `/premium/report/${productKey}` });
});

app.post("/api/premium/logout", (_req, res) => {
  clearAccessCookie(res);
  return res.json({ ok: true });
});

// Protected report route
app.get("/premium/report/:productKey", (req, res) => {
  const { productKey } = req.params;
  const product = PRODUCT_KEYS[productKey];

  if (!product) {
    return res.status(404).send("Unknown premium report.");
  }

  const token = req.cookies?.hiq_access_token;
  const purchase = findPurchaseByToken(token);

  if (!purchase || purchase.productKey !== productKey || purchase.status !== "active") {
    return res.redirect(`/premium/login?product=${productKey}`);
  }

  if (!fs.existsSync(product.filePath)) {
    return res.status(500).send("Premium report file not found.");
  }

  return res.sendFile(product.filePath);
});

// Prevent direct access to protected files
app.get("/server/protected/:file", (_req, res) => {
  return res.status(403).send("Direct access to protected files is not allowed.");
});

app.listen(PORT, () => {
  console.log(`[server] HomeEstimateIQ running at ${BASE_URL}`);
});

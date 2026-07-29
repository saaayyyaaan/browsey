import { Hono } from 'hono';
import { createDodoCheckout, handleDodoWebhook, verifyPaymentWithDodo } from '../services/dodopayments.js';
import { activateWebsiteSponsorship } from '../dal/websites.js';

const app = new Hono();

// GET /api/payments/config - Gateway info
app.get('/config', (c) => {
  return c.json({
    provider: 'dodopayments',
    enabled: true,
    currency: 'USD',
  });
});

// POST /api/payments/checkout - Create Dodo Payments Checkout
app.post('/checkout', async (c) => {
  try {
    const body = await c.req.json();
    const { websiteId, packageId, billingCycle, userEmail, userName } = body;

    if (!websiteId) {
      return c.json({ error: 'Website ID is required to launch sponsorship' }, 400);
    }

    const session = await createDodoCheckout({
      websiteId,
      packageId: packageId || 'homepage',
      billingCycle: billingCycle || 'monthly',
      customerEmail: userEmail || '',
      customerName: userName || 'Browsey Sponsor',
      returnUrl: `https://browsey.space/advertise?success=true`,
    });

    return c.json({
      success: true,
      checkoutUrl: session.checkoutUrl,
      paymentId: session.paymentId,
    });
  } catch (err) {
    console.error('Dodo checkout creation error:', err);
    return c.json({ error: err.message || 'Failed to create payment checkout' }, 500);
  }
});

// POST /api/payments/verify - Verify payment status server-side before activating features
app.post('/verify', async (c) => {
  try {
    const body = await c.req.json();
    const { websiteId, paymentId } = body;

    if (!websiteId) {
      return c.json({ error: 'Website ID is required' }, 400);
    }

    if (paymentId) {
      const isVerified = await verifyPaymentWithDodo(paymentId);
      if (!isVerified) {
        return c.json({ error: 'Payment verification failed with Dodo Payments API.' }, 400);
      }
    }

    const updatedSite = await activateWebsiteSponsorship(websiteId);
    return c.json({ success: true, site: updatedSite });
  } catch (err) {
    console.error('Payment verification error:', err);
    return c.json({ error: 'Failed to verify payment' }, 500);
  }
});

// POST /api/payments/webhook - Handle Dodo Webhook Notifications
app.post('/webhook', async (c) => {
  try {
    const payload = await c.req.json();
    const result = await handleDodoWebhook(payload);

    if (result && result.action === 'activate_sponsorship' && result.websiteId) {
      console.log(`[Dodo Webhook] Activating sponsorship for site: ${result.websiteId}`);
      await activateWebsiteSponsorship(result.websiteId);
    }

    return c.json({ received: true, status: 'processed', action: result?.action });
  } catch (err) {
    console.error('Dodo Webhook error:', err);
    return c.json({ error: err.message || 'Webhook processing failed' }, 400);
  }
});

export default app;

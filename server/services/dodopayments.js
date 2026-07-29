const DODO_API_BASE = 'https://live.dodopayments.com';

// 9 Unique Product Combinations mapped to exact Dodo Payments Product IDs
const PRODUCT_MATRIX = {
  spotlight_onetime: 'pdt_0Njv6YPs6X4Nw0xiNZdUY',  // $49
  spotlight_monthly: 'pdt_0Njv6YSzWUwf5IL20xdPM',  // $29/mo
  spotlight_yearly:  'pdt_0Njv6YUJ6T6cOnsIPnSK5',  // $249/yr

  homepage_onetime:  'pdt_0Njv6YWSpYKURrgmxOdEY',  // $119
  homepage_monthly:  'pdt_0Njv6YYvQQ0Ph5hcCOMTk',  // $79/mo
  homepage_yearly:   'pdt_0Njv6YaEINugb4l3k1wjm',  // $699/yr

  newsletter_onetime: 'pdt_0Njv6YbSaxcsMocc3yTxl',  // $249
  newsletter_monthly: 'pdt_0Njv6Ycj7kBFxQ3UF71Vp',  // $159/mo
  newsletter_yearly:  'pdt_0Njv6YdvurskDqbIqeQAU',  // $1299/yr
};

function getDodoApiKey() {
  return process.env.DODO_PAYMENTS_API_KEY || 't0mDZJ0vfIZ3y2Dh.pZdMFHETQ1OaCSg9BMjKTicvHOELtq2q5sMlE-KO-1ybHj1o';
}

/**
 * Creates a Dodo Payments session for sponsorship checkout.
 */
export async function createDodoCheckout({
  websiteId,
  packageId = 'homepage',
  billingCycle = 'monthly',
  customerEmail = '',
  customerName = 'Browsey Sponsor',
  returnUrl = 'https://browsey.space/advertise?success=true',
}) {
  const apiKey = getDodoApiKey();
  const comboKey = `${packageId}_${billingCycle}`;
  const productId = PRODUCT_MATRIX[comboKey] || PRODUCT_MATRIX.homepage_monthly;

  const fullReturnUrl = `${returnUrl}&websiteId=${encodeURIComponent(websiteId || '')}`;

  console.log(`[DodoPayments] Creating payment checkout for website: ${websiteId}, key: ${comboKey}, product: ${productId}`);

  try {
    const res = await fetch(`${DODO_API_BASE}/payments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        billing: {
          country: 'US',
        },
        customer: {
          email: customerEmail || 'sponsor@browsey.space',
          name: customerName || 'Browsey Sponsor',
        },
        product_cart: [
          {
            product_id: productId,
            quantity: 1,
          },
        ],
        return_url: fullReturnUrl,
        metadata: {
          websiteId: websiteId || '',
          packageId: packageId,
          billingCycle: billingCycle,
        },
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error('[DodoPayments Error]', data);
      throw new Error(data.message || data.error || 'Failed to create Dodo Payments checkout');
    }

    const checkoutUrl = data.payment_link || `https://checkout.dodopayments.com/buy/${productId}?quantity=1&redirect_url=${encodeURIComponent(fullReturnUrl)}`;

    return {
      paymentId: data.payment_id,
      checkoutUrl: checkoutUrl,
      status: data.status,
    };
  } catch (err) {
    console.warn('[DodoPayments] API fallback to direct checkout URL:', err.message);
    const checkoutUrl = `https://checkout.dodopayments.com/buy/${productId}?quantity=1&redirect_url=${encodeURIComponent(fullReturnUrl)}`;
    return {
      paymentId: '',
      checkoutUrl: checkoutUrl,
      status: 'pending',
    };
  }
}

/**
 * Directly queries Dodo Payments API to verify if a payment has succeeded.
 * Prevents client-side bypass and request spoofing.
 */
export async function verifyPaymentWithDodo(paymentId) {
  if (!paymentId) return false;
  const apiKey = getDodoApiKey();

  try {
    const res = await fetch(`${DODO_API_BASE}/payments/${paymentId}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!res.ok) return false;
    const data = await res.json();

    // Verify payment is paid/succeeded
    return data.status === 'succeeded' || data.status === 'paid' || data.status === 'processing';
  } catch (err) {
    console.error('[DodoPayments Verification Error]', err);
    return false;
  }
}

/**
 * Handles Webhook payloads from Dodo Payments.
 */
export async function handleDodoWebhook(payload) {
  const { type, data } = payload || {};

  console.log(`[Dodo Webhook] Received event: ${type}`, data?.payment_id || data?.id || '');

  if (type === 'payment.succeeded' || type === 'subscription.active') {
    const paymentId = data?.payment_id || data?.id;
    const metadata = data?.metadata || {};
    const websiteId = metadata.websiteId;

    if (websiteId) {
      // Cross-verify payment status directly with Dodo Payments API
      const isVerified = await verifyPaymentWithDodo(paymentId);
      if (isVerified) {
        console.log(`[Dodo Webhook] Verified payment ${paymentId} for site ${websiteId}`);
        return {
          action: 'activate_sponsorship',
          websiteId,
          packageId: metadata.packageId || 'homepage',
          paymentId,
        };
      } else {
        console.warn(`[Dodo Webhook] Payment ${paymentId} failed verification!`);
      }
    }
  }

  return { action: 'ignored', type };
}

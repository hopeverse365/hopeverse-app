
app.post('/api/checkout', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: 'HopeVerse Subscription' },
          unit_amount: 799,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: 'https://frontend-7a02u9rf4-hopeverse.vercel.app/success',
      cancel_url: 'https://frontend-7a02u9rf4-hopeverse.vercel.app/dashboard',
    });
    res.json({ url: session.url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

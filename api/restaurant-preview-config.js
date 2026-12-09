module.exports = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { VERCEL_ENV, RESTAURANT_SANDBOX_URL: url, RESTAURANT_SANDBOX_PUBLISHABLE_KEY: key } = process.env;
  if (VERCEL_ENV !== 'preview' || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url || '') ||
      !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key || '')) {
    return res.status(404).json({ error: 'Sandbox de Preview no configurado' });
  }
  res.json({ url, key });
};

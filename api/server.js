export default async function handler(req, res) {
  // Minimal test - samo vrati response bez ikakvih operacija
  return res.status(200).json({ 
    message: "Handler is working",
    method: req.method,
    url: req.url,
    timestamp: new Date().toISOString()
  });
}

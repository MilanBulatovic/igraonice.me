export default async function handler(req, res) {
  try {
    return res.status(200).json({ 
      message: "Testing after route-builder fix",
      method: req.method,
      url: req.url
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}


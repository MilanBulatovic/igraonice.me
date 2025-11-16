export default async function handler(req, res) {
  console.log("Function called:", req.method, req.url);
  return res.status(200).json({ 
    message: "Function is working!",
    url: req.url,
    method: req.method 
  });
}
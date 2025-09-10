import type { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "POST") {
      const response = await axios.post("http://localhost:8787/ask", req.body);
      res.status(200).json(response.data);
    } else if (req.method === "GET") {
      const response = await axios.get("http://localhost:8787/health");
      res.status(200).json(response.data);
    } else { res.status(405).end(); }
  } catch(err:any){ res.status(500).json({ error: err.message }); }
}
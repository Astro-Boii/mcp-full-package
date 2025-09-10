import express from "express";
import dotenv from "dotenv";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 8787;
app.use(express.json());
app.get("/health", (req, res) => { res.json({ ok: true }); });
app.post("/ask", (req, res) => {
  const { question } = req.body;
  res.json({ answer: `You asked: "${question}". Resume parser not implemented.` });
});
app.post("/email", (req, res) => {
  const { to, subject, body } = req.body;
  console.log(`Pretending to send email → To: ${to}, Subject: ${subject}, Body: ${body}`);
  res.json({ status: "ok", previewUrl: "https://ethereal.email/message/demo" });
});
app.listen(PORT, () => { console.log("HTTP server listening on http://localhost:" + PORT); });

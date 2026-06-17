const fs = require("fs");
const { Telegraf } = require("telegraf");
const OpenAI = require("openai");
require("dotenv").config();

const bot = new Telegraf(process.env.BOT_TOKEN);

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("AI Marketing Bot Running");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
});

const strategist = fs
  .readFileSync("./knowledge/01-strategist.md", "utf8")
  .slice(0, 2000);

const lastCall = new Map();

bot.on("text", async (ctx) => {
  try {
    const userId = ctx.from.id;
    const now = Date.now();

    // Rate limit
    if (
      lastCall.get(userId) &&
      now - lastCall.get(userId) < 3000
    ) {
      return ctx.reply("⏳ รอสักครู่ก่อนถามใหม่");
    }

    lastCall.set(userId, now);

    const userMessage = ctx.message.text;

    const prompt = `
${strategist}

User:
${userMessage}
`;

    const completion = await client.responses.create({
      model: "gpt-5-mini",
      input: prompt,
    });

    const response = completion.output_text;

    return ctx.reply(response || "⚠️ AI ไม่ได้ส่งคำตอบกลับมา");

  } catch (err) {
    console.error(err);

    if (err.status === 429) {
      return ctx.reply("⚠️ ระบบ AI ถูกจำกัดการใช้งานชั่วคราว");
    }

    return ctx.reply("❌ ระบบขัดข้อง กรุณาลองใหม่");
  }
});

bot.launch();
console.log("AI Marketing Bot Running...");
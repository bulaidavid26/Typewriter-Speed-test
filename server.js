const express = require("express");
const { createClient } = require("redis");

const app = express();
app.use(express.json());

const redis = createClient({ url: process.env.REDIS_URL });

redis.on("error", (error) => console.error("Redis error:", error));

async function start() {
  await redis.connect();

  app.get("/logo.svg", (request, response) => {
    response.sendFile("logo.svg", { root: __dirname });
  });

  app.get("/", (request, response) => {
    response.sendFile("Typewriter Speed Test.html", { root: __dirname });
  });

  app.get("/api/best/:duration", async (request, response) => {
    const duration = Number(request.params.duration);
    if (![15, 30, 60].includes(duration)) {
      return response.status(400).json({ error: "Invalid duration" });
    }

    const value = await redis.get(`typewriter:best:${duration}`);
    response.json({ best: Number(value) || 0 });
  });

  app.post("/api/best/:duration", async (request, response) => {
    const duration = Number(request.params.duration);
    const score = Number(request.body.score);
    if (![15, 30, 60].includes(duration) || !Number.isInteger(score) || score < 0) {
      return response.status(400).json({ error: "Invalid score" });
    }

    const key = `typewriter:best:${duration}`;
    const previous = Number(await redis.get(key)) || 0;
    const best = Math.max(previous, score);
    await redis.set(key, best);
    response.json({ best, isBest: score > previous });
  });

  app.listen(3000, "0.0.0.0", () => {
    console.log("Typewriter app listening on port 3000");
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

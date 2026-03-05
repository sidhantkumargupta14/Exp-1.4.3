const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

const client = redis.createClient();

client.connect();

let seats = {
  1: "available",
  2: "available",
  3: "available",
  4: "available",
  5: "available"
};

app.post("/book/:seatId", async (req, res) => {

  const seatId = req.params.seatId;

  const lockKey = `seat_lock_${seatId}`;

  const isLocked = await client.get(lockKey);

  if (isLocked) {
    return res.json({
      message: "Seat is currently locked by another user"
    });
  }

  await client.set(lockKey, "locked", {
    EX: 10
  });

  if (seats[seatId] === "booked") {

    await client.del(lockKey);

    return res.json({
      message: "Seat already booked"
    });
  }

  seats[seatId] = "booked";

  await client.del(lockKey);

  res.json({
    message: `Seat ${seatId} booked successfully`
  });

});

app.get("/seats", (req, res) => {
  res.json(seats);
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
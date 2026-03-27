import express from 'express';
import { PrismaClient } from '@prisma/client';
import cors from 'cors';

const prisma = new PrismaClient();
const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/footprint', async (req, res) => {
  try {
    const footprint = await prisma.activity.findMany();
    res.json(footprint);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/footprint', async (req, res) => {
  try {
    const { type, amount } = req.body;
    
    // CO2 factors (kg CO2 per unit)
    const factors = {
      car: 0.17,    // per km
      flight: 0.24, // per km
      energy: 0.38  // per kWh
    };

    if (!Object.hasOwn(factors, type)) {
      return res.status(400).json({ error: 'Invalid activity type' });
    }
    
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const factor = factors[type];
    const entry = await prisma.activity.create({
      data: { 
        type, 
        amount: parsedAmount, 
        co2: parsedAmount * factor 
      }
    });
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

const server = app.listen(3001, () => console.log('Backend running on port 3001'));

const shutdown = async () => {
  console.log('Shutting down...');
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

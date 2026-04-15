import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import ingestRouter from './routes/ingest.js';
import conversationsRouter from './routes/conversations.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/v1/personas/:personaId/ingest', ingestRouter);
app.use('/v1/personas/:personaId/sessions', conversationsRouter);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`njam-api listening on :${port}`);
});

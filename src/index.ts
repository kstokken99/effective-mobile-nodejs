import express from 'express';
import { config } from './config';
import { appRouter } from './app';

const app = express();

app.use(express.json());
app.use('/', appRouter);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

export default app;

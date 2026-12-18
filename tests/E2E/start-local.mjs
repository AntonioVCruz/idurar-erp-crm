// Isolated scratch database; never reads backend/.env or contacts a shared DB.
import { resolve } from 'node:path';
import { require } from '../../backend/test/load-source.mjs';
import { registerAllModels } from '../../backend/test/setup/helpers/mongo.mjs';

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongo = await MongoMemoryServer.create({
  binary: { version: '7.0.24' },
  instance: { ip: '127.0.0.1', dbName: 'idurar_exploration' },
});
process.env.DATABASE = mongo.getUri('idurar_exploration');
process.env.JWT_SECRET = 'local-synthetic-exploration-only';
process.env.NODE_ENV = 'development';
process.env.RESEND_API = '';
process.env.OPENAI_API_KEY = '';
registerAllModels();
const mongoose = require('mongoose');
await mongoose.connect(process.env.DATABASE);
const { install } = require(resolve('backend/src/setup/installer.ts'));
await install({
  name: 'Exploration Owner', email: 'owner@example.com',
  password: 'LocalExplore123!', companyName: 'Synthetic Exploration',
  country: 'United States', timezone: 'UTC', language: 'en_us', currency: 'USD',
});
const app = require(resolve('backend/src/app.ts'));
const server = app.listen(8888, '127.0.0.1', () => console.log('LOCAL_READY API http://127.0.0.1:8888'));
async function stop() {
  server.closeAllConnections();
  await new Promise(done => server.close(done));
  await mongoose.disconnect();
  await mongo.stop();
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

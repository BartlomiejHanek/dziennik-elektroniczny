import 'dotenv/config';
import app from './app.js';
import { connectToDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 4000;

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error('SESSION_SECRET musi mieć co najmniej 32 znaki.');
  process.exit(1);
}

try {
  await connectToDatabase();
  app.listen(port, () => console.log(`API działa na porcie ${port}.`));
} catch (error) {
  console.error('Nie udało się połączyć z MongoDB. Sprawdź lokalny plik .env i dostęp do Atlas.');
  const redactConnectionString = (value) => typeof value === 'string'
    ? value.replace(/(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi, '$1[redacted]@')
      .replace(/([?&](?:password|pwd|authMechanismProperties)=)[^&\s]*/gi, '$1[redacted]')
    : undefined;
  const serverErrors = error.reason?.servers instanceof Map
    ? [...error.reason.servers.values()].map(({ error: serverError }) => ({
      name: serverError?.name,
      code: serverError?.code,
      causeCode: serverError?.cause?.code,
    }))
    : [];
  console.error('Diagnostyka połączenia MongoDB:', JSON.stringify({
    name: error.name,
    message: redactConnectionString(error.message),
    code: error.code,
    syscall: error.syscall,
    hostname: error.hostname,
    address: error.address,
    port: error.port,
    causeCode: error.cause?.code,
    causeMessage: redactConnectionString(error.cause?.message),
    serverErrors,
  }));
  process.exit(1);
}

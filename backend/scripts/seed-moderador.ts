import * as bcrypt from 'bcryptjs';
import { connect, connection, model, Schema } from 'mongoose';

const [email, senha, nome = 'Moderador'] = process.argv.slice(2);
if (!email || !senha) {
  console.error('Uso: npm run seed:moderador -- <email> <senha> [nome]');
  process.exit(1);
}

async function main() {
  await connect(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/mappin');
  const User = model('User', new Schema({}, { strict: false, timestamps: true }), 'users');
  await User.updateOne(
    { email: email.toLowerCase() },
    {
      $set: { nome, perfil: 'moderador', senhaHash: await bcrypt.hash(senha, 10) },
      $setOnInsert: { email: email.toLowerCase(), preferencias: {} },
    },
    { upsert: true },
  );
  console.log(`Moderador ${email} criado/atualizado.`);
  await connection.close();
}
main();

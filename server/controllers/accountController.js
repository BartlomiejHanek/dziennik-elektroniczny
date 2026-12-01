import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function updateProfile(req, res, next) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ message: 'Imię i nazwisko musi mieć od 2 do 80 znaków.' });
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    return res.status(400).json({ message: 'Podaj poprawny adres e-mail.' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'Sesja wygasła. Zaloguj się ponownie.' });

    user.name = name;
    user.email = email;
    await user.save();
    return res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Ten adres e-mail jest już używany przez inne konto.' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Sprawdź poprawność danych profilu.' });
    }
    return next(error);
  }
}

export async function changePassword(req, res, next) {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword) return res.status(400).json({ message: 'Wpisz obecne hasło.' });
  if (newPassword.length < 10) {
    return res.status(400).json({ message: 'Nowe hasło musi mieć co najmniej 10 znaków.' });
  }
  if (Buffer.byteLength(newPassword, 'utf8') > 72) {
    return res.status(400).json({ message: 'Nowe hasło może mieć maksymalnie 72 bajty.' });
  }

  try {
    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) return res.status(401).json({ message: 'Sesja wygasła. Zaloguj się ponownie.' });

    const currentMatches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!currentMatches) {
      return res.status(400).json({ message: 'Obecne hasło jest nieprawidłowe. Hasło nie zostało zmienione.' });
    }
    if (await bcrypt.compare(newPassword, user.passwordHash)) {
      return res.status(400).json({ message: 'Nowe hasło musi różnić się od obecnego.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    return res.json({ message: 'Hasło zostało zmienione.' });
  } catch (error) {
    return next(error);
  }
}

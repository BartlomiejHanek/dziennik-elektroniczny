import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { accountApi } from '../lib/api.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass = 'mt-2 h-12 w-full rounded-[11px] border border-[#e7e8ef] bg-white px-4 text-[13px] text-[#30344e] outline-none transition focus:border-[#9b88f2] focus:ring-4 focus:ring-violet/10';

function Field({ id, label, type = 'text', value, onChange, autoComplete, maxLength }) {
  return (
    <label htmlFor={id} className="block text-[11px] font-bold text-[#34384f]">
      {label}
      <input id={id} name={id} type={type} value={value} onChange={onChange} autoComplete={autoComplete} maxLength={maxLength} required className={inputClass} />
    </label>
  );
}

function Notice({ error, children }) {
  if (!children) return null;
  return <p role={error ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2.5 text-[11px] leading-relaxed ${error ? 'border-[#f0cbd0] bg-[#fff6f7] text-[#a54855]' : 'border-[#ccebd9] bg-[#f2fbf6] text-[#397657]'}`}>{children}</p>;
}

export default function AccountPage() {
  const { user, setAuthenticatedUser } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [profileNotice, setProfileNotice] = useState(null);
  const [profilePending, setProfilePending] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [passwordNotice, setPasswordNotice] = useState(null);
  const [passwordPending, setPasswordPending] = useState(false);

  async function saveProfile(event) {
    event.preventDefault();
    setProfileNotice(null);
    if (profile.name.trim().length < 2 || profile.name.trim().length > 80) {
      setProfileNotice({ error: true, text: 'Imię i nazwisko musi mieć od 2 do 80 znaków.' });
      return;
    }
    if (!emailPattern.test(profile.email.trim())) {
      setProfileNotice({ error: true, text: 'Podaj poprawny adres e-mail.' });
      return;
    }

    setProfilePending(true);
    try {
      const { user: updatedUser } = await accountApi.updateProfile({ name: profile.name, email: profile.email });
      setAuthenticatedUser(updatedUser);
      setProfile({ name: updatedUser.name, email: updatedUser.email });
      setProfileNotice({ text: 'Dane profilu zostały zapisane.' });
    } catch (error) {
      setProfileNotice({ error: true, text: error.message });
    } finally {
      setProfilePending(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setPasswordNotice(null);
    if (!password.currentPassword) {
      setPasswordNotice({ error: true, text: 'Wpisz obecne hasło.' });
      return;
    }
    if (password.newPassword.length < 10) {
      setPasswordNotice({ error: true, text: 'Nowe hasło musi mieć co najmniej 10 znaków.' });
      return;
    }
    if (new TextEncoder().encode(password.newPassword).length > 72) {
      setPasswordNotice({ error: true, text: 'Nowe hasło może mieć maksymalnie 72 bajty.' });
      return;
    }

    setPasswordPending(true);
    try {
      const result = await accountApi.changePassword(password);
      setPassword({ currentPassword: '', newPassword: '' });
      setPasswordNotice({ text: result.message });
    } catch (error) {
      setPasswordNotice({ error: true, text: error.message });
    } finally {
      setPasswordPending(false);
    }
  }

  return (
    <div className="w-full max-w-[500px]">
      <Link to="/test" className="mb-5 inline-flex items-center gap-2 text-[11px] font-bold text-violet hover:text-[#5c40d4]">← Powrót do danych konta</Link>
      <div className="mb-5 flex items-center gap-2 text-[9px] font-bold tracking-[1.3px] text-[#66a985]">
        <span className="grid size-7 place-items-center rounded-lg bg-[#ebf8f1]" aria-hidden="true">✓</span>
        USTAWIENIA KONTA
      </div>
      <h2 className="font-display mb-2 text-[28px] font-bold tracking-[-1px] text-[#202441]">Zarządzaj kontem</h2>
      <p className="mb-5 text-[12px] leading-relaxed text-[#9295a5]">Zmieniaj dane swojego profilu i aktualizuj hasło.</p>

      <form onSubmit={saveProfile} className="mb-5 space-y-4 rounded-2xl border border-[#e9e9f0] bg-[#fcfcfe] p-4 sm:p-5">
        <h3 className="text-[13px] font-bold text-[#30344e]">Dane profilu</h3>
        <Field id="profile-name" label="Imię i nazwisko" value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} autoComplete="name" maxLength={80} />
        <Field id="profile-email" label="Adres e-mail" type="email" value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} autoComplete="email" maxLength={254} />
        <Notice error={profileNotice?.error}>{profileNotice?.text}</Notice>
        <button type="submit" disabled={profilePending} className="w-full rounded-[11px] bg-violet px-4 py-3 text-[12px] font-bold text-white transition hover:bg-[#5c40d4] disabled:opacity-60">{profilePending ? 'Zapisywanie…' : 'Zapisz dane profilu'}</button>
      </form>

      <form onSubmit={savePassword} className="space-y-4 rounded-2xl border border-[#e9e9f0] bg-[#fcfcfe] p-4 sm:p-5">
        <h3 className="text-[13px] font-bold text-[#30344e]">Zmiana hasła</h3>
        <p className="text-[11px] leading-relaxed text-[#9295a5]">Ze względów bezpieczeństwa serwer sprawdzi obecne hasło przed zapisaniem nowego.</p>
        <Field id="current-password" label="Obecne hasło" type="password" value={password.currentPassword} onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))} autoComplete="current-password" />
        <Field id="new-password" label="Nowe hasło (minimum 10 znaków)" type="password" value={password.newPassword} onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))} autoComplete="new-password" />
        <Notice error={passwordNotice?.error}>{passwordNotice?.text}</Notice>
        <button type="submit" disabled={passwordPending} className="w-full rounded-[11px] border border-[#e0dafa] bg-white px-4 py-3 text-[12px] font-bold text-violet transition hover:bg-[#f7f5ff] disabled:opacity-60">{passwordPending ? 'Zapisywanie…' : 'Zmień hasło'}</button>
      </form>
    </div>
  );
}

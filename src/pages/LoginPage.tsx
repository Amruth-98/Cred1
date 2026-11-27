import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ScanText,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { CredSureLogo } from '../components/CredSureLogo';
import { FormInput } from '../components/FormInput';
import { DEMO_PASSWORD } from '../data/seedData';
import { useCredSure } from '../services/credSureStore';
import type { UserRole } from '../types/credsure';

const DEMO_ROLE_CARDS: {
  role: UserRole;
  label: string;
  email: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'agency',
    label: 'Verification Agency',
    email: 'agency@credsure.demo',
    icon: <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  {
    role: 'institution',
    label: 'Educational Institution',
    email: 'institution@credsure.demo',
    icon: <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
  {
    role: 'admin',
    label: 'Administrator',
    email: 'admin@credsure.demo',
    icon: <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />,
  },
];

export function LoginPage() {
  const { loginWithEmail } = useCredSure();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('agency');
  const [email, setEmail] = useState('agency@credsure.demo');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');

  const handleSelectDemoRole = (role: UserRole, demoEmail: string) => {
    setSelectedRole(role);
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginWithEmail(email, password);
    if (!result.ok || !result.user) {
      setError(result.error || 'Unable to sign in.');
      return;
    }

    if (result.user.role === 'admin') {
      navigate('/admin');
    } else if (result.user.role === 'institution') {
      navigate('/institution');
    } else {
      navigate('/agency');
    }
  };

  return (
    <div className="min-h-screen bg-[#060B1E] grid grid-cols-1 lg:grid-cols-2">
      {/* LEFT SECTION: Trust Vault Identity (#0B1433) */}
      <section className="bg-[#0B1433] border-b lg:border-b-0 lg:border-r border-[#26336B] px-8 py-12 lg:px-16 flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md flex flex-col items-start">
          {/* Circular gold outline housing large shield logo */}
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#D4A84B] bg-[#060B1E]/60">
            <CredSureLogo size={42} />
          </div>

          <h1 className="mt-7 font-sora text-[36px] sm:text-[42px] font-bold tracking-tight text-white leading-tight">
            CredSure
          </h1>

          <p className="mt-1 font-fraunces italic text-[22px] text-[#D4A84B]">
            Trust, verified.
          </p>

          <p className="mt-4 text-[14px] leading-relaxed text-[#A9B4D6]">
            Online Educational Record Authentication and Verification System for
            accredited institutions, verification agencies, and compliance
            administrators.
          </p>

          <ul className="mt-8 w-full space-y-4 border-t border-[#26336B] pt-7">
            <li className="flex items-center gap-3.5 text-[14px] text-[#C7D0EA]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#26336B] bg-[#111A3D] text-[#D4A84B]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <span>Instant rule-based verification.</span>
            </li>
            <li className="flex items-center gap-3.5 text-[14px] text-[#C7D0EA]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#26336B] bg-[#111A3D] text-[#D4A84B]">
                <ScrollText className="h-4 w-4" aria-hidden="true" />
              </div>
              <span>Complete audit trail.</span>
            </li>
            <li className="flex items-center gap-3.5 text-[14px] text-[#C7D0EA]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#26336B] bg-[#111A3D] text-[#D4A84B]">
                <ScanText className="h-4 w-4" aria-hidden="true" />
              </div>
              <span>OCR-assisted certificate reading.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* RIGHT SECTION: White Sign-In Card on Dark Navy Canvas */}
      <section className="flex items-center justify-center bg-[#060B1E] px-6 py-12 lg:px-12">
        <div className="w-full max-w-[440px] rounded-[20px] bg-white p-8 sm:p-9 text-slate-900 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-sora text-[22px] font-bold tracking-tight text-[#0B1433]">
                Sign in to Trust Vault
              </h2>
              <p className="mt-1 text-[13px] text-slate-500">
                Select a demonstration role or enter your demo credentials.
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1433]">
              <CredSureLogo size={22} />
            </div>
          </div>

          {/* Demo Role Selection Buttons */}
          <div className="mt-6">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Demo Role Selection
            </span>
            <div className="flex flex-col gap-2">
              {DEMO_ROLE_CARDS.map((item) => {
                const active =
                  selectedRole === item.role &&
                  email.trim().toLowerCase() === item.email;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleSelectDemoRole(item.role, item.email)}
                    className={`flex items-center justify-between gap-3 rounded-[10px] border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#4F46E5]/10 text-[#4F46E5]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-[13px] font-semibold">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono-id text-[11px] opacity-80">
                      {item.email}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <FormInput
              label="Email Address"
              type="email"
              variant="light"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agency@credsure.demo"
              required
              autoComplete="email"
            />

            <FormInput
              label="Password"
              type="password"
              variant="light"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter demo password"
              required
              autoComplete="current-password"
            />

            {error ? (
              <div
                role="alert"
                className="rounded-[10px] border border-[#F43F5E]/30 bg-[#F43F5E]/10 px-3.5 py-2.5 text-[12px] font-medium text-[#E11D48]"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="btn-primary-gradient mt-1 w-full rounded-[12px] px-4 py-3 text-[14px] font-semibold text-white cursor-pointer"
            >
              Sign in
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] text-slate-500">
            <span>Demo environment. Fictitious data.</span>
            <span className="font-mono-id text-slate-600">{email}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

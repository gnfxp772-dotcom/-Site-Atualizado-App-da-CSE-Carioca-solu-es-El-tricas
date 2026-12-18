import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../types';

export const AuthScreen: React.FC = () => {
  const {
    setView,
    signInGoogle,
    signInDemoClient,
    signInDemoAdmin,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loginEmail, setLoginEmail] = useState('mariana.silva@exemplo.com');
  const [loginPassword, setLoginPassword] = useState('••••••');
  const [rememberMe, setRememberMe] = useState(true);

  // Registration form fields
  const [regName, setRegName] = useState('');
  const [regCpf, setRegCpf] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPassConfirm, setRegPassConfirm] = useState('');
  const [regCep, setRegCep] = useState('');
  const [regStreet, setRegStreet] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [regNeighborhood, setRegNeighborhood] = useState('');
  const [regComplement, setRegComplement] = useState('');
  const [regCity, setRegCity] = useState('Cascavel');
  const [regState, setRegState] = useState('PR');
  const [regLgpd, setRegLgpd] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      showToast('Informe seu e-mail para continuar.', 'error');
      return;
    }
    if (loginEmail.toLowerCase().includes('david') || loginEmail.toLowerCase().includes('admin')) {
      signInDemoAdmin();
      return;
    }
    signInDemoClient({ email: loginEmail.trim() });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPass.length < 6) {
      showToast('A senha deve ter no mínimo 6 dígitos.', 'error');
      return;
    }
    if (regPass !== regPassConfirm) {
      showToast('As senhas digitadas não coincidem.', 'error');
      return;
    }
    if (!regLgpd) {
      showToast('É necessário aceitar os Termos de Uso e LGPD.', 'error');
      return;
    }

    signInDemoClient({
      name: regName.trim() || 'Novo Cliente',
      cpf: regCpf.trim(),
      whatsapp: regWhatsapp.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim(),
      zipCode: regCep.trim(),
      street: regStreet.trim(),
      number: regNumber.trim(),
      neighborhood: regNeighborhood.trim(),
      complement: regComplement.trim(),
      city: regCity.trim() || 'Cascavel',
      state: regState.trim() || 'PR',
    });
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface flex flex-col">
      {/* Top Bar */}
      <div className="bg-primary-deep text-on-primary-deep px-4 py-2.5 flex items-center justify-between border-b border-primary">
        <button
          type="button"
          onClick={() => setView('site')}
          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary-container hover:text-electric-yellow transition-colors"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            arrow_back
          </span>
          <span>Voltar para o site</span>
        </button>

        <button
          type="button"
          onClick={signInDemoAdmin}
          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-electric-yellow hover:underline"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            admin_panel_settings
          </span>
          <span>Painel do David</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6">
        <div className="w-full max-w-md flex flex-col rounded-2xl overflow-hidden shadow-sm border border-outline-variant bg-surface-subtle">
          {/* Brand Header */}
          <header className="bg-primary text-on-primary px-4 pt-6 pb-8 flex flex-col items-center text-center gap-2">
            <SafeImage
              src={ASSETS.logo}
              alt="Logotipo oficial Carioca Soluções Elétricas"
              className="w-20 h-20 rounded-xl object-contain bg-primary-deep border border-primary-deep"
            />
            <div className="flex flex-col gap-0.5">
              <h1 className="font-headline text-[26px] leading-[32px] font-bold text-on-primary">
                Área do Cliente
              </h1>
              <p className="font-body text-xs text-electric-yellow">
                Segurança e qualidade em cada conexão.
              </p>
            </div>
          </header>

          <main className="flex-1 px-4 -mt-4 pb-6 flex flex-col gap-4">
            <section className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Modo de acesso"
                className="grid grid-cols-2 gap-1 bg-surface-subtle p-1 rounded-[10px] border border-outline-variant"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => setMode('login')}
                  className={`py-2 rounded-[8px] font-label text-sm font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-muted hover:text-primary'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => setMode('register')}
                  className={`py-2 rounded-[8px] font-label text-sm font-semibold transition-colors ${
                    mode === 'register'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-muted hover:text-primary'
                  }`}
                >
                  Criar conta
                </button>
              </div>

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-primary">
                      E-mail
                    </span>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2.5 font-body text-[15px] text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-primary">
                      Senha
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Digite sua senha"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2.5 pr-10 font-body text-[15px] text-on-surface focus:border-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Mostrar ou ocultar senha"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-primary p-1"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </label>

                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-outline-variant text-primary focus:ring-primary"
                      />
                      <span className="font-body text-xs text-on-surface-muted">
                        Manter conectado
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          'Enviamos instruções de redefinição para o e-mail cadastrado.',
                          'info'
                        )
                      }
                      className="font-label text-xs font-semibold text-primary hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      login
                    </span>
                    <span>Entrar na Área do Cliente</span>
                  </button>

                  <div className="relative flex py-1 items-center">
                    <div className="flex-grow border-t border-outline-variant" />
                    <span className="flex-shrink mx-3 text-xs font-body text-on-surface-muted">
                      ou
                    </span>
                    <div className="flex-grow border-t border-outline-variant" />
                  </div>

                  <button
                    type="button"
                    onClick={() => signInGoogle('client-home')}
                    className="w-full inline-flex items-center justify-center gap-2 bg-surface text-primary border border-outline px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-surface-subtle transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      account_circle
                    </span>
                    <span>Entrar com Google</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-primary">
                      Nome completo
                    </span>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Ex: Mariana Oliveira"
                      className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        CPF
                      </span>
                      <input
                        type="text"
                        required
                        value={regCpf}
                        onChange={(e) => setRegCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        WhatsApp
                      </span>
                      <input
                        type="tel"
                        required
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                        placeholder="(45) 99999-0000"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        Telefone
                      </span>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="(45) 3000-0000"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        E-mail
                      </span>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="nome@exemplo.com"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        Senha
                      </span>
                      <input
                        type="password"
                        required
                        value={regPass}
                        onChange={(e) => setRegPass(e.target.value)}
                        placeholder="Mínimo 6 dígitos"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-primary">
                        Confirmar senha
                      </span>
                      <input
                        type="password"
                        required
                        value={regPassConfirm}
                        onChange={(e) => setRegPassConfirm(e.target.value)}
                        placeholder="Repita a senha"
                        className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="pt-2 border-t border-outline-variant flex flex-col gap-2">
                    <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                      Endereço para atendimento
                    </span>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="col-span-1 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          CEP
                        </span>
                        <input
                          type="text"
                          required
                          value={regCep}
                          onChange={(e) => setRegCep(e.target.value)}
                          placeholder="85810-011"
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                      <label className="col-span-2 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Rua
                        </span>
                        <input
                          type="text"
                          required
                          value={regStreet}
                          onChange={(e) => setRegStreet(e.target.value)}
                          placeholder="Rua Paraná"
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="col-span-1 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Número
                        </span>
                        <input
                          type="text"
                          required
                          value={regNumber}
                          onChange={(e) => setRegNumber(e.target.value)}
                          placeholder="1420"
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                      <label className="col-span-2 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Bairro
                        </span>
                        <input
                          type="text"
                          required
                          value={regNeighborhood}
                          onChange={(e) => setRegNeighborhood(e.target.value)}
                          placeholder="Centro"
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="col-span-1 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Compl.
                        </span>
                        <input
                          type="text"
                          value={regComplement}
                          onChange={(e) => setRegComplement(e.target.value)}
                          placeholder="Casa / Apto"
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                      <label className="col-span-1 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Cidade
                        </span>
                        <input
                          type="text"
                          required
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                      <label className="col-span-1 flex flex-col gap-1">
                        <span className="font-label text-xs font-semibold text-on-surface-muted">
                          Estado
                        </span>
                        <input
                          type="text"
                          required
                          value={regState}
                          onChange={(e) => setRegState(e.target.value)}
                          className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-2.5 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>

                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={regLgpd}
                      onChange={(e) => setRegLgpd(e.target.checked)}
                      className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="font-body text-xs text-on-surface-muted">
                      Concordo com a Política de Privacidade e os Termos de Uso (LGPD) para tratamento dos meus dados de atendimento.
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-6 py-3 rounded-[10px] font-label text-sm font-semibold hover:bg-yellow-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      person_add
                    </span>
                    <span>Concluir cadastro</span>
                  </button>
                </form>
              )}
            </section>

            {/* Segurança LGPD */}
            <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-3">
              <span
                className="material-symbols-outlined text-primary shrink-0"
                aria-hidden="true"
              >
                lock
              </span>
              <p className="font-body text-xs text-on-surface-muted">
                Seus dados pessoais são protegidos conforme a LGPD e utilizados apenas para seus orçamentos e agendamentos.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

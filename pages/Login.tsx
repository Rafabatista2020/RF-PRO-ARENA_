
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole, UserStatus, PlanType, Advertisement, SocialLink, PlayerProfile, LoginLayoutConfig, NewsItem, Tournament } from '../types';
import { ADMIN_CREDENTIALS, POSITIONS, PLAN_LIMITS } from '../constants';
import { generateId, generateTeamOwnerScenario } from '../services/dataService';
import { hashPassword, validatePasswordStrength } from '../services/authService'; 
import { Shield, Eye, Lock, Briefcase, Users, Upload, Camera, Check, LogIn, ChevronLeft, ChevronRight, Star, X, Info, FileText, Smartphone, MessageSquare, EyeOff, RefreshCw, Zap, Crown, Trash2, UserPlus, Play, Instagram, Facebook, Twitter, Youtube, Gamepad2, LinkIcon, Globe } from '../components/Icons';
import PlansModal from '../components/PlansModal'; 

interface LoginProps {
  onLogin: (user: User) => void;
  onRegister: (user: User, playerProfile?: PlayerProfile) => void;
  onResetPassword?: (username: string, newPass: string) => Promise<boolean>; 
  adminWhatsapp: string;
  customLogoUrl?: string;
  customBackgroundUrl?: string;
  customBackgroundSize?: 'cover' | 'contain' | '100% 100%';
  bannerLogoUrl?: string; 
  ads: Advertisement[];
  news: NewsItem[]; 
  socialLinks?: SocialLink[];
  loginLayout?: LoginLayoutConfig;
  enableExternalCarousel?: boolean; 
  enableThemedBackground?: boolean; 
  onSimulatePlayer?: () => void;
  onHardReset?: () => void; 
  tournaments?: Tournament[]; // New Prop for Organizer Socials
}

const Login: React.FC<LoginProps> = ({ 
    onLogin, onRegister, onResetPassword, adminWhatsapp, customLogoUrl, customBackgroundUrl, customBackgroundSize, bannerLogoUrl, ads, news = [], socialLinks = [], loginLayout, enableExternalCarousel = true, enableThemedBackground = true, onSimulatePlayer, onHardReset, tournaments = []
}) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'VERIFY_2FA' | 'FORGOT_PASSWORD'>('LOGIN');
  const [registerType, setRegisterType] = useState<'ORGANIZER' | 'PLAYER' | 'TEAM_OWNER'>('ORGANIZER');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [showPlansModal, setShowPlansModal] = useState(false); 
  
  // Login State
  const [loginRole, setLoginRole] = useState<UserRole>(UserRole.ORGANIZER); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [error, setError] = useState('');

  // Register Shared State
  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regEmail, setRegEmail] = useState(''); 
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [regWhatsapp, setRegWhatsapp] = useState('');

  // Register Organizer State
  const [regPlan, setRegPlan] = useState<PlanType>(PlanType.FREE);

  // Register Player State
  const [regNick, setRegNick] = useState('');
  const [regPlatform, setRegPlatform] = useState<string[]>([]);
  const [regPos, setRegPos] = useState<string[]>([]);
  const [regMode, setRegMode] = useState<'VIRTUAL' | 'REAL' | 'BOTH'>('VIRTUAL');
  
  // Shared Team Info
  const [regTeamName, setRegTeamName] = useState('');
  const [regTeamLogo, setRegTeamLogo] = useState('');

  // 2FA State
  const [verificationCode, setVerificationCode] = useState(''); 
  const [enteredCode, setEnteredCode] = useState(''); 
  const [pendingUserPayload, setPendingUserPayload] = useState<{user: User, profile?: PlayerProfile} | null>(null);
  
  // Forgot Password State
  const [forgotUser, setForgotUser] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1); 
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  
  // 2FA Visual Toast State
  const [simulationToast, setSimulationToast] = useState<{visible: boolean, code: string} | null>(null);

  // Plans Rotation State
  const [currentPlanIndex, setCurrentPlanIndex] = useState(1); 
  const PLANS_LIST = [PlanType.FREE, PlanType.PRO, PlanType.ELITE];

  const platforms = ['PS4', 'PS5', 'XBOX ONE', 'XBOX SERIES', 'PC'];

  // FETCH OFFICIAL TOURNAMENT SOCIAL LINKS
  const officialTournamentsSocials = useMemo(() => {
      // Filter for tournaments that are ACTIVE AND OFFICIAL
      const activeOfficial = tournaments.filter(t => t.status === 'ACTIVE' && t.isOfficial && t.socialLinks && t.socialLinks.length > 0);
      
      const allLinks: (SocialLink & { tournamentName: string })[] = [];
      activeOfficial.forEach(t => {
          if (t.socialLinks) {
              t.socialLinks.forEach(link => {
                  allLinks.push({ ...link, tournamentName: t.name });
              });
          }
      });
      return allLinks;
  }, [tournaments]);

  // --- AUTO ROTATION LOGIC ---
  useEffect(() => {
    let interval: any;
    if (enableExternalCarousel) {
        // Auto-rotate every 4 seconds if enabled
        interval = setInterval(() => {
            setCurrentPlanIndex((prev) => (prev + 1) % PLANS_LIST.length);
        }, 4000);
    }
    return () => {
        if (interval) clearInterval(interval);
    };
  }, [enableExternalCarousel]);

  const nextPlan = () => {
      setCurrentPlanIndex((prev) => (prev + 1) % PLANS_LIST.length);
  };

  const prevPlan = () => {
      setCurrentPlanIndex((prev) => (prev - 1 + PLANS_LIST.length) % PLANS_LIST.length);
  };

  // Helper for Social Icons
  const getSocialIcon = (platform: string) => {
      switch(platform) {
          case 'INSTAGRAM': return <Instagram size={20} />;
          case 'FACEBOOK': return <Facebook size={20} />;
          case 'TWITTER': return <Twitter size={20} />;
          case 'YOUTUBE': return <Youtube size={20} />;
          case 'DISCORD': return <Gamepad2 size={20} />;
          case 'WEBSITE': return <Globe size={20} />;
          case 'WHATSAPP': return <MessageSquare size={20} />;
          default: return <LinkIcon size={20} />;
      }
  };

  // ... (Simulation Handlers remain the same) ...
  const handleQuickPlayer = () => {
      const uid = generateId();
      const user: User = {
          id: `sim_player_${uid}`,
          name: `Jogador Simulado ${uid.substring(0,3)}`,
          username: `player_${uid}`,
          role: UserRole.PLAYER,
          status: UserStatus.APPROVED,
          plan: PlanType.FREE,
          password: '123'
      };
      const profile: PlayerProfile = {
          userId: user.id,
          nickname: `Craque ${uid.substring(0,3)}`,
          platforms: ['PS5', 'PC'],
          positions: ['MEI', 'SA'],
          mode: 'VIRTUAL',
          trophies: []
      };
      onRegister(user, profile);
      setTimeout(() => onLogin(user), 100);
  };

  const handleQuickOrganizer = () => {
      onLogin({
          id: 'dev_org_fixed',
          name: 'Organizador Dev',
          username: 'org_dev',
          role: UserRole.ORGANIZER,
          status: UserStatus.APPROVED,
          plan: PlanType.ELITE
      });
  };

  const handleQuickAdmin = () => {
      onLogin({
          id: 'dev_admin_fixed',
          name: 'Admin Supremo',
          username: 'admin_dev',
          role: UserRole.ADMIN,
          status: UserStatus.APPROVED,
          plan: PlanType.ELITE
      });
  };
  
  const handleQuickTeamOwner = () => {
      const { user, profile } = generateTeamOwnerScenario();
      onRegister(user, profile); 
      setTimeout(() => onLogin(user), 100); 
  };

  const handleQuickTeamOwner2 = () => {
      const uid = generateId();
      const user: User = {
          id: `sim_owner_rival_${uid}`,
          name: 'Presidente Rival',
          username: `rival_${uid}`,
          role: UserRole.TEAM_OWNER,
          status: UserStatus.APPROVED,
          plan: PlanType.FREE,
          password: '123'
      };
      
      const roster = Array.from({length: 6}).map((_, i) => ({
          id: `rival_p_${uid}_${i}`,
          name: `Red Player ${i+1}`,
          position: i === 0 ? 'GK' : (i === 1 ? 'ZGD' : 'ST'),
          status: 'ACTIVE' as const,
          matches: Math.floor(Math.random() * 10), 
          goals: i > 1 ? Math.floor(Math.random() * 5) : 0, 
          assists: Math.floor(Math.random() * 3), 
          averageRating: 6.0 + Math.random() * 3
      }));

      const profile: PlayerProfile = {
          userId: user.id,
          nickname: 'Rival',
          platforms: [],
          positions: [],
          mode: 'BOTH',
          teamName: 'Red Devils FC',
          teamLogoUrl: 'https://cdn-icons-png.flaticon.com/512/1152/1152912.png', 
          trophies: [],
          clubData: {
              foundingYear: '2020',
              primaryColor: '#ef4444',
              secondaryColor: '#000000',
              roster: roster,
              notices: [],
              history: []
          }
      };
      
      onRegister(user, profile);
      setTimeout(() => onLogin(user), 100);
  };

  const handleTeamLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setRegTeamLogo(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const togglePlatform = (p: string) => {
      if (regPlatform.includes(p)) {
          setRegPlatform(regPlatform.filter(x => x !== p));
      } else {
          setRegPlatform([...regPlatform, p]);
      }
  };

  const togglePos = (p: string) => {
      if (regPos.includes(p)) {
          setRegPos(regPos.filter(x => x !== p));
      } else {
          setRegPos([...regPos, p]);
      }
  };

  const showToast = (code: string) => {
    setSimulationToast({ visible: true, code });
    setTimeout(() => {
        setSimulationToast(null);
    }, 15000);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isAdminLogin) {
      if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        onLogin({
          id: 'admin',
          name: 'Administrator',
          username: 'admin',
          role: UserRole.ADMIN,
          plan: PlanType.ELITE
        });
      } else {
        const storedUsers = JSON.parse(localStorage.getItem('rf_pro_arena_db_v1') || '{"users":[]}').users;
        const hashedPassword = await hashPassword(password);
        
        const user = storedUsers.find((u: User) => 
            u.username === username && 
            u.role === UserRole.MODERATOR && 
            (u.password === hashedPassword || u.password === password)
        );
        
        if (user) {
            onLogin(user);
        } else {
            setError('Credenciais inválidas.');
        }
      }
    } else {
      const storedUsers = JSON.parse(localStorage.getItem('rf_pro_arena_db_v1') || '{"users":[]}').users;
      const hashedPassword = await hashPassword(password);
      
      const user = storedUsers.find((u: User) => 
          u.username === username && 
          (u.password === hashedPassword || u.password === password)
      );
      
      if (user) {
        if (user.role === UserRole.ADMIN || user.role === UserRole.MODERATOR) {
            setError('Use o acesso Admin/Moderador.');
            return;
        }

        if (user.role === UserRole.ORGANIZER && user.status === UserStatus.PENDING) {
          setError('Sua conta ainda está pendente de aprovação.');
        } else if (user.status === UserStatus.REJECTED) {
          setError('Sua conta foi rejeitada.');
        } else {
          onLogin(user);
        }
      } else {
        setError('Usuário ou senha incorretos.');
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const strength = validatePasswordStrength(regPass);
    if (!strength.valid) {
        setError(strength.message || 'Senha fraca.');
        return;
    }

    if (regPass !== regConfirm) {
      setError('As senhas não coincidem.');
      return;
    }

    if (registerType === 'PLAYER') {
        try {
            const storedData = JSON.parse(localStorage.getItem('rf_pro_arena_db_v1') || '{"playerProfiles":[], "users":[]}');
            const profiles: PlayerProfile[] = storedData.playerProfiles || [];
            
            const nickExists = profiles.some(p => p.nickname?.trim().toLowerCase() === regNick.trim().toLowerCase());
            if (nickExists) {
                setError('Já existe um jogador registrado com este nick.');
                return;
            }
        } catch (e) {
            console.error("Error checking duplicates", e);
        }
    }

    const userId = generateId();
    const hashedPassword = await hashPassword(regPass);

    let userRole = UserRole.ORGANIZER;
    if (registerType === 'PLAYER') userRole = UserRole.PLAYER;
    if (registerType === 'TEAM_OWNER') userRole = UserRole.TEAM_OWNER;

    const newUser: User = {
      id: userId,
      name: regName,
      username: regUser,
      email: regEmail, 
      password: hashedPassword, 
      role: userRole,
      status: userRole === UserRole.ORGANIZER ? UserStatus.PENDING : UserStatus.APPROVED, 
      plan: registerType === 'ORGANIZER' ? regPlan : PlanType.FREE,
      whatsapp: regWhatsapp
    };

    let playerProfile: PlayerProfile | undefined;

    if (registerType === 'PLAYER') {
        playerProfile = {
            userId: userId,
            nickname: regNick || regName,
            platforms: regPlatform,
            positions: regPos,
            mode: regMode,
            teamName: regTeamName, // Optional for player
            teamLogoUrl: regTeamLogo,
            trophies: []
        };
    } else if (registerType === 'TEAM_OWNER') {
        playerProfile = {
            userId: userId,
            nickname: regName, 
            platforms: [],
            positions: [],
            mode: 'BOTH',
            teamName: regTeamName,
            teamLogoUrl: regTeamLogo,
            trophies: []
        };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationCode(code);
    setPendingUserPayload({ user: newUser, profile: playerProfile });
    
    showToast(code);
    setMode('VERIFY_2FA');
  };

  const handleVerifyCode = (e: React.FormEvent) => {
      e.preventDefault();
      if (enteredCode === verificationCode && pendingUserPayload) {
          onRegister(pendingUserPayload.user, pendingUserPayload.profile);
          setMode('LOGIN');
          setPendingUserPayload(null);
          setEnteredCode('');
          setSimulationToast(null);
          if (pendingUserPayload.user.role === UserRole.ORGANIZER) {
              alert('Cadastro realizado! Aguarde a aprovação do administrador.');
          } else {
              alert('Conta criada com sucesso! Faça login.');
          }
      } else {
          setError('Código incorreto. Tente novamente.');
      }
  };

  const initiateForgotPassword = (e: React.FormEvent) => {
      e.preventDefault();
      if(!forgotUser) {
          setError('Digite seu usuário ou e-mail.');
          return;
      }
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setVerificationCode(code);
      showToast(code);
      setForgotStep(2);
      setError('');
  };

  const completeForgotPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (enteredCode !== verificationCode) {
          setError('Código incorreto.');
          return;
      }
      
      const strength = validatePasswordStrength(newPass);
      if (!strength.valid) {
          setError(strength.message || 'Senha fraca.');
          return;
      }

      if (newPass !== confirmNewPass) {
          setError('Senhas não coincidem.');
          return;
      }

      if (onResetPassword) {
         const success = await onResetPassword(forgotUser, newPass);
         if (success) {
             alert('Senha redefinida com sucesso!');
             setMode('LOGIN');
             setForgotStep(1);
             setEnteredCode('');
             setNewPass('');
             setConfirmNewPass('');
             setForgotUser('');
         } else {
             setError('Usuário não encontrado.');
         }
      }
  };

  // --- SOCIAL CONTAINER POSITION ---
  const socialPos = loginLayout?.socialPos || { x: 50, y: 90, visible: true };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col md:flex-row text-sans"
         style={{ background: enableThemedBackground ? 'radial-gradient(circle at top, #0b1220 0%, #05070b 100%)' : '#020617' }}>
        
        {/* === 1. TOAST NOTIFICATION === */}
        {simulationToast && simulationToast.visible && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-500">
                <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 border-2 border-green-400">
                    <div className="bg-white p-2 rounded-full text-green-600"><MessageSquare size={24} /></div>
                    <div>
                        <p className="text-xs font-bold uppercase opacity-80">Mensagem Simulada</p>
                        <p className="text-lg font-bold">Código: <span className="text-yellow-300 text-2xl tracking-widest">{simulationToast.code}</span></p>
                    </div>
                    <button onClick={() => setSimulationToast(null)} className="ml-4 hover:text-green-200"><X /></button>
                </div>
            </div>
        )}

        {/* === 2. BACKGROUND & EFFECT LAYERS === */}
        {enableThemedBackground && customBackgroundUrl && (
             <div className="absolute inset-0 bg-center bg-no-repeat transition-all duration-1000 z-0 opacity-20"
                style={{ 
                    backgroundImage: `url(${customBackgroundUrl})`,
                    backgroundSize: customBackgroundSize || 'cover'
                }}
             ></div>
        )}

        {/* === 3. LEFT SECTION: PLANS CARD (CENTERED) === */}
        <div className={`flex-1 flex items-center justify-center relative z-10 p-6 md:p-12 ${!enableExternalCarousel ? 'hidden md:flex md:invisible' : ''}`}>
            {/* Plans card content (omitted for brevity, unchanged) */}
            <div className="relative w-full max-w-[420px] animate-in fade-in zoom-in duration-700">
                 <div className="rounded-[2rem] p-8 border border-slate-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] relative overflow-hidden"
                      style={{ background: enableThemedBackground ? 'linear-gradient(180deg, #0f1a32 0%, #0a121f 100%)' : '#0f172a' }}>
                      {enableThemedBackground && <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-[80px]"></div>}
                      
                      <div className="flex justify-between items-center mb-6">
                          <button onClick={prevPlan} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors"><ChevronLeft size={24}/></button>
                          {(() => {
                             const planType = PLANS_LIST[currentPlanIndex];
                             const config = PLAN_LIMITS[planType];
                             let title = 'GRÁTIS';
                             let price = 'R$ 0,00';
                             let titleColor = 'text-slate-300';
                             if (planType === PlanType.PRO) { title='PROFISSIONAL'; price='R$ 29,90'; titleColor='text-blue-500'; }
                             if (planType === PlanType.ELITE) { title='ELITE'; price='R$ 59,90'; titleColor='text-yellow-500'; }
                             return (<div className="text-center"><h2 className={`text-2xl font-black italic tracking-wider ${titleColor}`}>{title}</h2></div>);
                          })()}
                          <button onClick={nextPlan} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors"><ChevronRight size={24}/></button>
                      </div>

                      <div className="text-center mb-8">
                          {(() => {
                              const planType = PLANS_LIST[currentPlanIndex];
                              let price = 'R$ 0,00';
                              if (planType === PlanType.PRO) price='R$ 29,90';
                              if (planType === PlanType.ELITE) price='R$ 59,90';
                              return <h1 className="text-5xl font-bold text-white tracking-tight">{price}<span className="text-sm text-slate-500 ml-1 font-normal">/mês</span></h1>
                          })()}
                      </div>

                      <div className="space-y-4 mb-8 pl-4">
                          {(() => {
                             const planType = PLANS_LIST[currentPlanIndex];
                             const config = PLAN_LIMITS[planType];
                             return (
                                 <>
                                     <div className="flex items-center gap-3"><div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0"><Check size={12} className="text-white"/></div><span className="text-slate-300 text-sm font-medium">{config.maxGroups === 999 ? 'Grupos Ilimitados' : `Até ${config.maxGroups} Grupos`}</span></div>
                                     <div className="flex items-center gap-3"><div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0"><Check size={12} className="text-white"/></div><span className="text-slate-300 text-sm font-medium">{config.maxTeams === 999 ? 'Times Ilimitados' : `Até ${config.maxTeams} Times`}</span></div>
                                     <div className="flex items-center gap-3"><div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0"><Check size={12} className="text-white"/></div><span className="text-slate-300 text-sm font-medium">{config.canExport ? 'Exportação de Dados' : 'Sem Exportação'}</span></div>
                                 </>
                             );
                          })()}
                      </div>
                      
                      <div className="flex justify-center gap-2 mb-6">
                          {PLANS_LIST.map((p, idx) => (
                              <div key={p} className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentPlanIndex ? 'w-6 bg-blue-500' : 'w-1.5 bg-slate-700'}`}></div>
                          ))}
                      </div>

                      <button onClick={() => setShowPlansModal(true)} className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2"><Info size={16} /> Comparar os Planos</button>
                 </div>
            </div>
        </div>

        {/* === 4. RIGHT SECTION: LOGIN PANEL === */}
        <div className="w-full md:w-[480px] bg-[#000000]/40 backdrop-blur-xl border-l border-white/5 flex flex-col shadow-2xl relative z-20 h-full overflow-y-auto custom-scrollbar">
            <div className="p-8 md:p-12 flex-1 flex flex-col justify-center">
                {/* ... existing forms ... */}
                {/* Logo Area MODIFIED */}
                <div className="flex flex-col items-center justify-center mb-6">
                    {customLogoUrl ? (
                        <img src={customLogoUrl} alt="Logo" className="h-24 w-auto object-contain mb-4 drop-shadow-[0_0_15px_rgba(var(--theme-primary),0.5)] transition-all duration-500 hover:scale-105" />
                    ) : (
                        <div className="mb-4 p-4 rounded-full bg-slate-800/50 border border-slate-700 shadow-xl">
                            <Shield className="w-16 h-16" style={{ color: 'var(--theme-primary)' }}/>
                        </div>
                    )}
                    <h1 className="text-4xl font-black text-white italic tracking-tighter">
                        RF-PRO <span style={{ color: 'var(--theme-primary)' }}>ARENA</span>
                    </h1>
                    <p className="text-slate-400 text-sm mt-2 font-medium tracking-wide">
                        {mode === 'LOGIN' ? 'BEM-VINDO' : mode === 'REGISTER' ? 'CRIAR CONTA' : 'RECUPERAR'}
                    </p>
                    <p className="text-slate-500 text-xs mt-1">Entre com suas credenciais para acessar.</p>
                </div>

                {/* SIMULATION BUTTONS (Added/Restored) */}
                <div className="mb-6 grid grid-cols-2 gap-2 opacity-60 hover:opacity-100 transition-opacity">
                    <button onClick={handleQuickPlayer} className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-slate-700">
                        <Play size={10} /> Simular Jogador
                    </button>
                    <button onClick={handleQuickOrganizer} className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-slate-700">
                        <Shield size={10} /> Simular Organizador
                    </button>
                    <button onClick={handleQuickTeamOwner} className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-slate-700">
                        <Briefcase size={10} /> Simular Dono
                    </button>
                    <button onClick={handleQuickTeamOwner2} className="bg-red-900/50 hover:bg-red-800 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-red-800">
                        <Briefcase size={10} /> Simular Dono 2
                    </button>
                    <button onClick={handleQuickAdmin} className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-slate-700 col-span-2">
                        <Crown size={10} /> Acesso Admin Supremo
                    </button>
                    {onHardReset && (
                        <button onClick={onHardReset} className="bg-red-600 hover:bg-red-500 text-white text-[10px] py-2 px-2 rounded font-bold uppercase flex items-center justify-center gap-1 border border-red-500 col-span-2">
                             <Trash2 size={10} /> Resetar Dados (Limpar Tudo)
                        </button>
                    )}
                </div>

                {/* Login Button Group */}
                {(mode === 'LOGIN' || mode === 'REGISTER') && !isAdminLogin && (
                    <div className="grid grid-cols-3 gap-2 mb-6">
                         {[
                             { id: UserRole.ORGANIZER, icon: Shield, label: 'ORGANIZADOR' },
                             { id: UserRole.PLAYER, icon: Users, label: 'JOGADOR' },
                             { id: UserRole.TEAM_OWNER, icon: Briefcase, label: 'DONO TIME' }
                         ].map((role) => (
                             <button 
                                 key={role.id} 
                                 type="button"
                                 onClick={() => { setLoginRole(role.id); setRegisterType(role.id as any); }}
                                 className={`flex flex-col items-center justify-center py-3 rounded-xl border transition-all duration-300 ${
                                     (mode === 'LOGIN' ? loginRole === role.id : registerType === role.id)
                                     ? 'text-white border-transparent shadow-lg transform scale-105' 
                                     : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                                 }`}
                                 style={{
                                     backgroundColor: (mode === 'LOGIN' ? loginRole === role.id : registerType === role.id) ? 'var(--theme-primary)' : undefined
                                 }}
                             >
                                 <role.icon size={18} className="mb-1"/>
                                 <span className="text-[9px] font-black tracking-wider">{role.label}</span>
                             </button>
                         ))}
                    </div>
                )}

                {/* === FORMS === */}
                {mode === 'LOGIN' && (
                    <form onSubmit={handleLoginSubmit} className="space-y-5 animate-in fade-in">
                        <div className="space-y-4">
                            <div className="relative group">
                                <div className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-white transition-colors">
                                    <Users size={18}/>
                                </div>
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm focus:border-[var(--theme-primary)] focus:ring-1 focus:ring-[var(--theme-primary)] outline-none transition-all placeholder:text-slate-600"
                                    placeholder={isAdminLogin ? 'Usuário Admin' : 'Usuário / E-mail'}
                                />
                            </div>
                            <div className="relative group">
                                <div className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-white transition-colors">
                                    <Lock size={18}/>
                                </div>
                                <input 
                                    type={showLoginPass ? "text" : "password"} 
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-3.5 pl-12 pr-12 text-white text-sm focus:border-[var(--theme-primary)] focus:ring-1 focus:ring-[var(--theme-primary)] outline-none transition-all placeholder:text-slate-600"
                                    placeholder="Senha"
                                />
                                <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} className="absolute right-4 top-3.5 text-slate-500 hover:text-white">
                                    {showLoginPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {error && <p className="text-red-500 text-xs font-bold text-center bg-red-500/10 p-2 rounded">{error}</p>}

                        <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                             <button type="button" onClick={() => setIsAdminLogin(!isAdminLogin)} className="hover:text-white transition-colors">
                                {isAdminLogin ? 'Voltar' : 'Admin'}
                             </button>
                             <button type="button" onClick={() => setMode('FORGOT_PASSWORD')} className="hover:text-white transition-colors">
                                Esqueceu a senha?
                             </button>
                        </div>

                        <button 
                            type="submit" 
                            className="w-full text-white font-bold py-4 rounded-xl shadow-lg text-sm uppercase tracking-widest transition-all transform hover:-translate-y-1 hover:shadow-2xl flex items-center justify-center gap-2"
                            style={{ background: 'var(--theme-primary)' }}
                        >
                            <LogIn size={18} /> Entrar
                        </button>
                        
                        <div className="text-center mt-4">
                            <span className="text-slate-500 text-xs">Não tem uma conta? </span>
                            <button type="button" onClick={() => setMode('REGISTER')} className="text-white text-xs font-bold hover:underline" style={{ color: 'var(--theme-primary)' }}>Cadastre-se</button>
                        </div>
                    </form>
                )}

                {/* REGISTER FORM RESTORED */}
                {mode === 'REGISTER' && (
                     <form onSubmit={handleRegisterSubmit} className="space-y-4 animate-in fade-in">
                         {/* Scroll container for inputs */}
                         <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                             
                             {/* COMMON FIELDS */}
                             <input type="text" placeholder={registerType === 'ORGANIZER' ? 'Nome da Organização' : 'Nome Completo'} value={regName} onChange={e => setRegName(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                             <input type="text" placeholder="Usuário (Login)" value={regUser} onChange={e => setRegUser(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                             <input type="email" placeholder="E-mail" value={regEmail} onChange={e => setRegEmail(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                             <input type="text" placeholder="WhatsApp / Celular" value={regWhatsapp} onChange={e => setRegWhatsapp(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>

                             <div className="grid grid-cols-2 gap-2">
                                 <input type="password" placeholder="Senha" value={regPass} onChange={e => setRegPass(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                                 <input type="password" placeholder="Confirmar" value={regConfirm} onChange={e => setRegConfirm(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                             </div>
                             
                             {/* --- CONDITIONAL FIELDS: ORGANIZER --- */}
                             {registerType === 'ORGANIZER' && (
                                 <div className="pt-2">
                                     <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Selecione um Plano Inicial</label>
                                     <select value={regPlan} onChange={e => setRegPlan(e.target.value as PlanType)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none">
                                         <option value={PlanType.FREE}>FREE (Grátis)</option>
                                         <option value={PlanType.PRO}>PRO (Profissional)</option>
                                         <option value={PlanType.ELITE}>ELITE (Completo)</option>
                                     </select>
                                 </div>
                             )}

                             {/* --- CONDITIONAL FIELDS: TEAM OWNER --- */}
                             {registerType === 'TEAM_OWNER' && (
                                 <div className="pt-2 space-y-3">
                                     <div className="border-t border-slate-800 pt-2">
                                        <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Nome do Time</label>
                                        <input type="text" placeholder="Ex: Galácticos FC" value={regTeamName} onChange={e => setRegTeamName(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                                     </div>
                                     <div>
                                        <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Escudo / Logo do Time</label>
                                        <div className="flex gap-2">
                                            {regTeamLogo && <div className="w-10 h-10 rounded border border-slate-700 overflow-hidden"><img src={regTeamLogo} className="w-full h-full object-cover"/></div>}
                                            <label className="flex-1 cursor-pointer bg-slate-900/80 hover:bg-slate-800 border border-slate-800 rounded-xl p-3 text-slate-400 text-sm flex items-center justify-center gap-2 transition-colors">
                                                <Upload size={16}/> {regTeamLogo ? 'Trocar Logo' : 'Fazer Upload'}
                                                <input type="file" hidden accept="image/*" onChange={handleTeamLogoUpload} />
                                            </label>
                                        </div>
                                     </div>
                                 </div>
                             )}

                             {/* --- CONDITIONAL FIELDS: PLAYER --- */}
                             {registerType === 'PLAYER' && (
                                 <div className="pt-2 space-y-3">
                                     <div className="border-t border-slate-800 pt-2">
                                        <input type="text" placeholder="Nick / Apelido (Como aparecerá nos jogos)" value={regNick} onChange={e => setRegNick(e.target.value)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none"/>
                                     </div>
                                     
                                     <div>
                                         <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Modo de Jogo Principal</label>
                                         <select value={regMode} onChange={e => setRegMode(e.target.value as any)} className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-[var(--theme-primary)] outline-none">
                                             <option value="VIRTUAL">Futebol Virtual (E-Sports)</option>
                                             <option value="REAL">Futebol Real (Campo/Futsal)</option>
                                             <option value="BOTH">Ambos</option>
                                         </select>
                                     </div>

                                     <div>
                                         <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Plataformas</label>
                                         <div className="flex gap-1 flex-wrap">
                                             {platforms.map(p => (
                                                 <button 
                                                    type="button" 
                                                    key={p} 
                                                    onClick={()=>togglePlatform(p)} 
                                                    className={`px-2 py-1 text-[10px] border rounded transition-colors ${regPlatform.includes(p) ? 'bg-white text-black border-white' : 'bg-transparent border-slate-700 text-slate-500 hover:border-slate-500'}`}
                                                 >
                                                     {p}
                                                 </button>
                                             ))}
                                         </div>
                                     </div>
                                     
                                     <div>
                                         <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">Posições</label>
                                         <div className="flex gap-1 flex-wrap max-h-24 overflow-y-auto custom-scrollbar">
                                             {POSITIONS.map(p => (
                                                 <button 
                                                    type="button" 
                                                    key={p} 
                                                    onClick={()=>togglePos(p)} 
                                                    className={`px-2 py-1 text-[10px] border rounded transition-colors ${regPos.includes(p) ? 'bg-white text-black border-white' : 'bg-transparent border-slate-700 text-slate-500 hover:border-slate-500'}`}
                                                 >
                                                     {p}
                                                 </button>
                                             ))}
                                         </div>
                                     </div>
                                 </div>
                             )}
                         </div>

                         {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}
                         
                         <button type="submit" className="w-full text-white font-bold py-4 rounded-xl shadow-lg text-sm uppercase tracking-widest transition-all" style={{ background: 'var(--theme-primary)' }}>Criar Conta</button>
                         <button type="button" onClick={() => setMode('LOGIN')} className="w-full text-slate-500 text-xs font-bold hover:text-white mt-2">Voltar para Login</button>
                     </form>
                )}

                {/* FORGOT PASS & 2FA (Keeping simple structure) */}
                {(mode === 'FORGOT_PASSWORD' || mode === 'VERIFY_2FA') && (
                     <div className="space-y-6 animate-in fade-in">
                          {/* ... 2FA and Forgot Password Code ... */}
                          {mode === 'VERIFY_2FA' ? (
                               <div className="text-center">
                                   <Smartphone size={40} className="mx-auto text-[var(--theme-primary)] mb-4"/>
                                   <input type="text" placeholder="000000" maxLength={6} value={enteredCode} onChange={e => setEnteredCode(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-center text-3xl font-mono text-white tracking-[0.5em] mb-4"/>
                                   <button onClick={handleVerifyCode} className="w-full bg-green-600 text-white font-bold py-3 rounded-xl">Confirmar</button>
                               </div>
                          ) : (
                               <div className="space-y-4">
                                   {forgotStep === 1 ? (
                                       <>
                                           <input type="text" placeholder="Usuário / E-mail" value={forgotUser} onChange={e => setForgotUser(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white"/>
                                           <button onClick={initiateForgotPassword} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl">Enviar Código</button>
                                       </>
                                   ) : (
                                       <>
                                           <input type="text" placeholder="Código" value={enteredCode} onChange={e => setEnteredCode(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white text-center font-mono tracking-widest"/>
                                           <input type="password" placeholder="Nova Senha" value={newPass} onChange={e => setNewPass(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white"/>
                                           <input type="password" placeholder="Confirmar" value={confirmNewPass} onChange={e => setConfirmNewPass(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white"/>
                                           <button onClick={completeForgotPassword} className="w-full bg-green-600 text-white font-bold py-3 rounded-xl">Redefinir</button>
                                       </>
                                   )}
                               </div>
                          )}
                          <button onClick={() => setMode('LOGIN')} className="w-full text-slate-500 text-xs font-bold hover:text-white">Cancelar</button>
                     </div>
                )}
            </div>

            <div className="p-4 text-center border-t border-white/5">
                <p className="text-[10px] text-slate-600 font-medium">© 2024 RF-PRO ARENA.</p>
            </div>
        </div>

        {/* === 5. SOCIAL MEDIA LINKS MODULE === */}
        {/* RENDER PROJECT SOCIAL LINKS */}
        {socialPos && socialPos.visible && socialLinks && socialLinks.length > 0 && (
            <div 
                className="absolute z-50 flex gap-4 pointer-events-none"
                style={{ 
                    left: `${socialPos.x}%`, 
                    top: `${socialPos.y}%`, 
                    transform: 'translate(-50%, -50%)',
                    width: 'max-content'
                }}
            >
                {socialLinks.map(link => (
                    <a 
                        key={link.id} 
                        href={link.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-black/30 backdrop-blur-md p-3 rounded-full border border-white/10 text-white/70 hover:text-white hover:bg-black/50 hover:border-brand-primary hover:scale-110 transition-all shadow-lg pointer-events-auto flex items-center justify-center group"
                    >
                        {getSocialIcon(link.platform)}
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            {link.platform}
                        </span>
                    </a>
                ))}
            </div>
        )}

        {/* RENDER OFFICIAL TOURNAMENT SOCIAL LINKS (DISTINCT VISUAL) */}
        {officialTournamentsSocials.length > 0 && (
            <>
                {officialTournamentsSocials.map(link => {
                    const posX = link.position?.x ?? 50;
                    const posY = link.position?.y ?? 50;
                    
                    return (
                        <div 
                            key={link.id}
                            className="absolute z-50 pointer-events-none"
                            style={{ 
                                left: `${posX}%`, 
                                top: `${posY}%`, 
                                transform: 'translate(-50%, -50%)',
                                width: 'max-content'
                            }}
                        >
                            <a 
                                href={link.url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="bg-gradient-to-br from-yellow-600 to-yellow-800 p-3 rounded-lg border-2 border-yellow-400 text-white hover:text-yellow-100 hover:scale-110 transition-all shadow-[0_0_15px_rgba(234,179,8,0.5)] pointer-events-auto flex items-center justify-center group animate-in zoom-in duration-500"
                            >
                                {getSocialIcon(link.platform)}
                                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-yellow-900 text-yellow-100 text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-yellow-500">
                                    {link.platform} (Oficial)
                                </span>
                            </a>
                        </div>
                    );
                })}
            </>
        )}

        {showPlansModal && <PlansModal onClose={() => setShowPlansModal(false)} />}
    </div>
  );
};

export default Login;

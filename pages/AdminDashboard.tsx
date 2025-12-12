
import React, { useState, useEffect } from 'react';
import { AppState, User, UserRole, UserStatus, PlanType, PlanConfig, Advertisement, Tournament, AppTheme, NewsItem, SocialLink } from '../types';
import { Users, Check, X, Shield, Upload, Trash2, Megaphone, Tag, Crown, UserCog, Edit, Save, Image, RefreshCw, Globe, Plus, Trophy, Star, FileText, LayoutList, Briefcase, AlertTriangle, Monitor, Instagram, Facebook, Twitter, Youtube, Gamepad2, LinkIcon, ArrowUp, ArrowDown, Palette, Eye } from '../components/Icons';
import { THEME_CONFIGS } from '../constants';

interface AdminDashboardProps {
  state: AppState;
  onApproveOrganizer: (id: string) => void;
  onRejectOrganizer: (id: string) => void;
  onUpdateSettings: (settings: Partial<AppState['settings']>) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCreateModerator: (user: User) => void;
  onDeleteUser: (id: string) => void;
  onUpdatePlan: (type: PlanType, config: PlanConfig) => void;
  onAddAd: (ad: Advertisement) => void;
  onDeleteAd: (id: string) => void;
  onToggleOfficialTournament: (id: string) => void;
  onDeleteTournament: (id: string) => void;
  onResetTournament: (id: string) => void;
  onAddNews: (news: NewsItem) => void; 
  onDeleteNews: (id: string) => void; 
  onSeedData?: () => void; 
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  state, onApproveOrganizer, onRejectOrganizer, onUpdateSettings, onLogoUpload,
  onCreateModerator, onDeleteUser, onUpdatePlan, onAddAd, onDeleteAd, onToggleOfficialTournament,
  onDeleteTournament, onResetTournament, onAddNews, onDeleteNews, onSeedData
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'organizers' | 'tournaments' | 'mods' | 'plans' | 'ads' | 'news' | 'official' | 'themes'>('overview');

  // Local State for Actions (Immediate)
  const [modName, setModName] = useState('');
  const [modUser, setModUser] = useState('');
  const [modPass, setModPass] = useState('');
  const [adTitle, setAdTitle] = useState('');
  const [adImage, setAdImage] = useState('');
  const [adLink, setAdLink] = useState('');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsType, setNewsType] = useState<NewsItem['type']>('INFO');

  // Social Media State
  const [newSocialUrl, setNewSocialUrl] = useState('');
  const [newSocialPlatform, setNewSocialPlatform] = useState<SocialLink['platform']>('INSTAGRAM');

  // Theme Preview State
  const [previewTheme, setPreviewTheme] = useState<AppTheme | null>(null);

  // --- CHANGE TRACKING & BUFFERING ---
  const [pendingSettings, setPendingSettings] = useState<Partial<AppState['settings']>>({});
  const [editingPlans, setEditingPlans] = useState<Record<string, Partial<PlanConfig>>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Helper to merge current state with pending changes for rendering
  const currentSettings = { ...state.settings, ...pendingSettings };
  const getPlanConfig = (type: PlanType) => ({ ...(state.planConfigs?.[type] || {}), ...(editingPlans[type] || {}) });

  // PREVIEW EFFECT: Apply theme temporarily to CSS vars
  useEffect(() => {
      const activeTheme = previewTheme || currentSettings.theme || AppTheme.THEME_EUROPA;
      const config = THEME_CONFIGS[activeTheme];
      const root = document.documentElement;
      
      // Force apply preview theme vars
      if (previewTheme) {
          root.style.setProperty('--theme-bg', config.bg);
          root.style.setProperty('--theme-surface', config.surface);
          root.style.setProperty('--theme-surface-highlight', config.surfaceHighlight);
          root.style.setProperty('--theme-border', config.border);
          root.style.setProperty('--theme-primary', config.primary);
          root.style.setProperty('--theme-text-main', config.textMain);
          root.style.setProperty('--theme-text-muted', config.textMuted);
      } else if (state.settings.theme) {
          // Revert to saved state theme when not previewing
          const savedConfig = THEME_CONFIGS[state.settings.theme];
          root.style.setProperty('--theme-bg', savedConfig.bg);
          root.style.setProperty('--theme-surface', savedConfig.surface);
          root.style.setProperty('--theme-surface-highlight', savedConfig.surfaceHighlight);
          root.style.setProperty('--theme-border', savedConfig.border);
          root.style.setProperty('--theme-primary', savedConfig.primary);
          root.style.setProperty('--theme-text-main', savedConfig.textMain);
          root.style.setProperty('--theme-text-muted', savedConfig.textMuted);
      }
  }, [previewTheme, state.settings.theme]);

  // Update Settings Buffer
  const updateLocalSetting = (key: keyof AppState['settings'], value: any) => {
      setPendingSettings(prev => ({ ...prev, [key]: value }));
      setHasChanges(true);
      setShowSuccess(false);
  };
  
  // Nested Settings Helper (Login Layout)
  const updateLocalLoginLayout = (updates: Partial<AppState['settings']['loginLayout']>) => {
      const currentLayout = pendingSettings.loginLayout || state.settings.loginLayout;
      updateLocalSetting('loginLayout', { ...currentLayout, ...updates });
  };
  
  // Deep Nested Helper (Login Layout Positions)
  const updateLocalLayoutPos = (section: 'brandingPos' | 'formPos' | 'plansPos' | 'socialPos', updates: any) => {
      const currentLayout = pendingSettings.loginLayout || state.settings.loginLayout;
      const currentSection = currentLayout[section] || {};
      updateLocalLoginLayout({
          [section]: { ...currentSection, ...updates }
      });
  };

  // Update Plan Buffer
  const handlePlanEditChange = (type: PlanType, field: keyof PlanConfig, value: any) => {
      setEditingPlans(prev => ({
          ...prev,
          [type]: { ...(prev[type] || {}), [field]: value }
      }));
      setHasChanges(true);
      setShowSuccess(false);
  };

  // --- SAVE ACTION ---
  const handleSaveChanges = () => {
      // 1. Commit Settings
      if (Object.keys(pendingSettings).length > 0) {
          onUpdateSettings(pendingSettings);
      }

      // 2. Commit Plans
      Object.keys(editingPlans).forEach(key => {
          const type = key as PlanType;
          // Merge original with updates to ensure complete object
          const finalConfig = { ...(state.planConfigs?.[type] || {}), ...(editingPlans[type] || {}) };
          // @ts-ignore
          onUpdatePlan(type, finalConfig);
      });

      // 3. Reset Buffers & Show Success
      setPendingSettings({});
      setEditingPlans({});
      setHasChanges(false);
      setPreviewTheme(null); // Clear preview on save
      setShowSuccess(true);

      // Hide success message after 3s
      setTimeout(() => setShowSuccess(false), 3000);
  };

  // --- HANDLERS (Actions remain immediate) ---
  const handleCreateMod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modName || !modUser || !modPass) return;
    onCreateModerator({
      id: Math.random().toString(36).substr(2, 9),
      name: modName,
      username: modUser,
      password: modPass,
      role: UserRole.MODERATOR
    });
    setModName(''); setModUser(''); setModPass('');
    alert('Moderador criado com sucesso!');
  };

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle || !adImage) return;
    onAddAd({
      id: Math.random().toString(36).substr(2, 9),
      title: adTitle,
      imageUrl: adImage,
      linkUrl: adLink,
      isActive: true
    });
    setAdTitle(''); setAdImage(''); setAdLink('');
    alert('Anúncio adicionado!');
  };

  const handleAddNews = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newsTitle || !newsContent) return;
      onAddNews({
          id: Math.random().toString(36).substr(2, 9),
          title: newsTitle,
          content: newsContent,
          type: newsType,
          date: Date.now()
      });
      setNewsTitle('');
      setNewsContent('');
      alert('Notícia publicada!');
  };

  // SOCIAL MEDIA HANDLERS
  const handleAddSocial = () => {
      if(!newSocialUrl) return;
      const newLink: SocialLink = {
          id: Math.random().toString(36).substr(2,9),
          platform: newSocialPlatform,
          url: newSocialUrl
      };
      const currentLinks = pendingSettings.socialLinks || state.settings.socialLinks || [];
      updateLocalSetting('socialLinks', [...currentLinks, newLink]);
      setNewSocialUrl('');
  };

  const handleRemoveSocial = (id: string) => {
      const currentLinks = pendingSettings.socialLinks || state.settings.socialLinks || [];
      updateLocalSetting('socialLinks', currentLinks.filter(l => l.id !== id));
  };

  const handleMoveSocial = (index: number, direction: 'UP' | 'DOWN') => {
      const currentLinks = [...(pendingSettings.socialLinks || state.settings.socialLinks || [])];
      if (direction === 'UP' && index > 0) {
          [currentLinks[index], currentLinks[index - 1]] = [currentLinks[index - 1], currentLinks[index]];
      } else if (direction === 'DOWN' && index < currentLinks.length - 1) {
          [currentLinks[index], currentLinks[index + 1]] = [currentLinks[index + 1], currentLinks[index]];
      }
      updateLocalSetting('socialLinks', currentLinks);
  };

  const handleBannerLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            updateLocalSetting('loginBannerLogoUrl', reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleProjectLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            updateLocalSetting('loginLogoUrl', reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleLoginBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            updateLocalSetting('loginBackgroundUrl', reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleAdImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setAdImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  // Filter lists
  const pendingOrganizers = (state.users || []).filter(u => u.role === UserRole.ORGANIZER && u.status === UserStatus.PENDING);
  const activeOrganizers = (state.users || []).filter(u => u.role === UserRole.ORGANIZER && u.status !== UserStatus.PENDING);

  return (
    <div className="p-8 pb-32">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-brand-text">Painel Administrativo</h1>
        <div className="flex gap-2 flex-wrap">
            {[
                { id: 'overview', icon: Shield, label: 'Geral' },
                { id: 'organizers', icon: Users, label: 'Organizadores' },
                { id: 'tournaments', icon: Trophy, label: 'Campeonatos' },
                { id: 'themes', icon: Palette, label: 'Temas Visuais' },
                { id: 'mods', icon: UserCog, label: 'Moderadores' },
                { id: 'plans', icon: Tag, label: 'Planos' },
                { id: 'ads', icon: Megaphone, label: 'Anúncios' },
                { id: 'news', icon: FileText, label: 'Notícias' },
                { id: 'official', icon: Crown, label: 'Oficiais' },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium text-sm ${
                        activeTab === tab.id 
                        ? 'bg-brand-primary text-white' 
                        : 'bg-brand-surfaceHighlight text-brand-textMuted hover:bg-brand-surface'
                    }`}
                >
                    <tab.icon size={16} /> {tab.label}
                </button>
            ))}
        </div>
      </div>

      {/* --- THEMES TAB --- */}
      {activeTab === 'themes' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-2 flex items-center gap-2"><Palette /> Temas Visuais Globais</h2>
              <p className="text-brand-textMuted text-sm mb-6">Selecione o tema padrão de todo o painel. Este tema será usado por padrão, mas organizadores podem personalizar seus próprios campeonatos.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {Object.entries(THEME_CONFIGS).map(([key, config]) => {
                      const isActive = (pendingSettings.theme || state.settings.theme) === key;
                      const isPreviewing = previewTheme === key;
                      
                      return (
                          <div 
                              key={key} 
                              className={`rounded-xl border-2 cursor-pointer relative overflow-hidden group transition-all ${isActive ? 'border-brand-primary ring-2 ring-brand-primary/30' : 'border-brand-border hover:border-brand-primary'}`}
                              onClick={() => setPreviewTheme(key as AppTheme)}
                          >
                              {/* Preview Box Color */}
                              <div className="h-24 w-full flex items-center justify-center relative" style={{ background: config.bg }}>
                                  <div className="absolute inset-0 opacity-20" style={{ background: config.surface }}></div>
                                  <div className="h-10 w-10 rounded-full flex items-center justify-center shadow-lg" style={{ background: config.surface, border: `2px solid ${config.border}` }}>
                                      <Trophy size={20} style={{ color: config.primary }} />
                                  </div>
                              </div>
                              
                              <div className="p-4 bg-brand-surfaceHighlight">
                                  <div className="flex justify-between items-center mb-2">
                                      <h3 className="font-bold text-brand-text text-sm">{config.name}</h3>
                                      {isActive && <Check size={16} className="text-green-500"/>}
                                  </div>
                                  <div className="flex gap-2 mb-3">
                                      <div className="h-4 w-4 rounded-full border border-white/10" style={{ background: config.bg }} title="Background"></div>
                                      <div className="h-4 w-4 rounded-full border border-white/10" style={{ background: config.surface }} title="Surface"></div>
                                      <div className="h-4 w-4 rounded-full border border-white/10" style={{ background: config.primary }} title="Primary"></div>
                                      <div className="h-4 w-4 rounded-full border border-white/10" style={{ background: config.border }} title="Border"></div>
                                  </div>
                                  
                                  <div className="flex gap-2">
                                      <button 
                                          onClick={(e) => {
                                              e.stopPropagation();
                                              updateLocalSetting('theme', key);
                                              setPreviewTheme(null); // Stop previewing once selected
                                          }}
                                          className={`flex-1 py-2 rounded text-xs font-bold transition-colors ${isActive ? 'bg-green-600 text-white' : 'bg-brand-surface border border-brand-border text-brand-textMuted hover:bg-brand-surfaceHighlight'}`}
                                      >
                                          {isActive ? 'Ativo' : 'Aplicar'}
                                      </button>
                                      {!isActive && (
                                          <button 
                                              onClick={(e) => { e.stopPropagation(); setPreviewTheme(key as AppTheme); }}
                                              className={`flex-1 py-2 rounded text-xs font-bold transition-colors border ${isPreviewing ? 'bg-yellow-600 border-yellow-600 text-white' : 'border-brand-border text-brand-textMuted hover:text-brand-text'}`}
                                          >
                                              {isPreviewing ? 'Visualizando' : 'Prévia'}
                                          </button>
                                      )}
                                  </div>
                              </div>
                          </div>
                      );
                  })}
              </div>
              
              {previewTheme && (
                  <div className="fixed bottom-24 right-8 z-50 bg-black/80 backdrop-blur border border-yellow-500 p-4 rounded-xl shadow-2xl animate-bounce">
                      <p className="text-yellow-500 font-bold mb-2 text-sm flex items-center gap-2"><Eye size={16}/> Modo Pré-visualização</p>
                      <div className="flex gap-2">
                          <button onClick={() => updateLocalSetting('theme', previewTheme)} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded text-xs font-bold">Aplicar Definitivo</button>
                          <button onClick={() => setPreviewTheme(null)} className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded text-xs font-bold">Cancelar</button>
                      </div>
                  </div>
              )}
          </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in">
             
             {/* QUICK STATS */}
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 <div className="bg-brand-surface p-6 rounded-xl border border-brand-border flex items-center gap-4">
                     <div className="p-3 bg-blue-900/50 rounded-full text-blue-400"><Users /></div>
                     <div>
                         <p className="text-sm text-brand-textMuted uppercase font-bold">Total Usuários</p>
                         <p className="text-2xl font-bold text-brand-text">{(state.users || []).length}</p>
                     </div>
                 </div>
                 <div className="bg-brand-surface p-6 rounded-xl border border-brand-border flex items-center gap-4">
                     <div className="p-3 bg-yellow-900/50 rounded-full text-yellow-400"><Trophy /></div>
                     <div>
                         <p className="text-sm text-brand-textMuted uppercase font-bold">Campeonatos</p>
                         <p className="text-2xl font-bold text-brand-text">{(state.tournaments || []).length}</p>
                     </div>
                 </div>
                 <div className="bg-brand-surface p-6 rounded-xl border border-brand-border flex items-center gap-4">
                     <div className="p-3 bg-green-900/50 rounded-full text-green-400"><Briefcase /></div>
                     <div>
                         <p className="text-sm text-brand-textMuted uppercase font-bold">Times Criados</p>
                         <p className="text-2xl font-bold text-brand-text">{(state.teams || []).length}</p>
                     </div>
                 </div>
                 {pendingOrganizers.length > 0 && (
                     <div onClick={() => setActiveTab('organizers')} className="bg-yellow-600 p-6 rounded-xl border border-yellow-400 flex items-center gap-4 cursor-pointer hover:scale-105 transition-transform shadow-lg animate-pulse">
                         <div className="p-3 bg-black/20 rounded-full text-white"><Shield /></div>
                         <div>
                             <p className="text-sm text-yellow-100 uppercase font-bold">Pendentes</p>
                             <p className="text-2xl font-bold text-white">{pendingOrganizers.length} Aprovações</p>
                         </div>
                     </div>
                 )}
             </div>

             <div className="bg-brand-surface p-6 rounded-xl border border-brand-border max-w-4xl">
                <h2 className="text-xl font-bold mb-4 text-brand-text">Configurações Globais</h2>
                
                {/* --- TOGGLES --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-brand-surfaceHighlight border border-brand-border rounded-xl flex justify-between items-center">
                        <div>
                            <h3 className="text-brand-text font-bold flex items-center gap-2"><Monitor size={18}/> Carrossel Externo</h3>
                            <p className="text-brand-textMuted text-xs mt-1">Carrossel de planos na tela de login.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer"
                                checked={currentSettings.enableExternalCarousel ?? true}
                                onChange={(e) => updateLocalSetting('enableExternalCarousel', e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                    </div>

                    <div className="p-4 bg-brand-surfaceHighlight border border-brand-border rounded-xl flex justify-between items-center">
                        <div>
                            <h3 className="text-brand-text font-bold flex items-center gap-2"><Image size={18}/> Fundo Temático</h3>
                            <p className="text-brand-textMuted text-xs mt-1">Ativar cores e imagens do tema.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                className="sr-only peer"
                                checked={currentSettings.enableThemedBackground ?? true}
                                onChange={(e) => updateLocalSetting('enableThemedBackground', e.target.checked)}
                            />
                            <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                        </label>
                    </div>
                </div>

                {/* --- PROJECT LOGO UPLOAD --- */}
                <div className="p-4 bg-brand-surfaceHighlight border border-brand-border rounded-xl mb-6">
                    <h3 className="text-brand-text font-bold flex items-center gap-2 mb-2"><Shield size={18} className="text-brand-primary"/> Logotipo do Projeto</h3>
                    <p className="text-brand-textMuted text-xs mb-3">Imagem que aparece acima do nome na tela de login e menu lateral.</p>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-black rounded-lg border border-brand-border flex items-center justify-center overflow-hidden">
                            {currentSettings.loginLogoUrl ? (
                                <img src={currentSettings.loginLogoUrl} className="w-full h-full object-contain" alt="Project Logo" />
                            ) : (
                                <Shield className="text-slate-600" size={32} />
                            )}
                        </div>
                        <div className="flex-1">
                            <label className="flex items-center gap-2 bg-brand-surface hover:bg-brand-surfaceHighlight text-brand-text border border-brand-border px-4 py-2 rounded-lg cursor-pointer transition-colors w-fit">
                                <Upload size={16} /> Fazer Upload do Logo
                                <input type="file" hidden accept="image/*" onChange={handleProjectLogoUpload} />
                            </label>
                            <p className="text-brand-textMuted text-[10px] mt-2">Recomendado: PNG Transparente (512x512)</p>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-brand-border">
                    <h3 className="font-bold text-brand-text mb-4">Editor de Login</h3>
                    <div className="flex gap-4 mb-4">
                        <button 
                            onClick={() => updateLocalLoginLayout({ mode: 'STANDARD' })}
                            className={`px-4 py-2 rounded text-xs font-bold border ${currentSettings.loginLayout.mode === 'STANDARD' ? 'bg-brand-primary border-brand-primary text-white' : 'border-brand-border text-brand-textMuted'}`}
                        >
                            Layout Padrão (Fixo)
                        </button>
                        <button 
                            onClick={() => updateLocalLoginLayout({ mode: 'CUSTOM' })}
                            className={`px-4 py-2 rounded text-xs font-bold border ${currentSettings.loginLayout.mode === 'CUSTOM' ? 'bg-brand-primary border-brand-primary text-white' : 'border-brand-border text-brand-textMuted'}`}
                        >
                            Layout Livre (Custom)
                        </button>
                    </div>

                    {currentSettings.loginLayout.mode === 'CUSTOM' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-brand-surfaceHighlight p-4 rounded-lg border border-brand-border animate-in fade-in">
                            <div>
                                <h4 className="text-xs text-brand-primary font-bold uppercase mb-3 flex items-center gap-2"><Briefcase size={14}/> Caixa de Login</h4>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Horizontal (X)</span>
                                            <span>{currentSettings.loginLayout.formPos.x}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.formPos.x} 
                                            onChange={(e) => updateLocalLayoutPos('formPos', { x: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Vertical (Y)</span>
                                            <span>{currentSettings.loginLayout.formPos.y}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.formPos.y} 
                                            onChange={(e) => updateLocalLayoutPos('formPos', { y: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs text-yellow-500 font-bold uppercase mb-3 flex items-center gap-2"><Tag size={14}/> Carousel de Planos</h4>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Horizontal (X)</span>
                                            <span>{currentSettings.loginLayout.plansPos?.x ?? 25}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.plansPos?.x ?? 25} 
                                            onChange={(e) => updateLocalLayoutPos('plansPos', { x: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Vertical (Y)</span>
                                            <span>{currentSettings.loginLayout.plansPos?.y ?? 50}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.plansPos?.y ?? 50} 
                                            onChange={(e) => updateLocalLayoutPos('plansPos', { y: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Escala / Zoom</span>
                                            <span>{currentSettings.loginLayout.plansPos?.scale ?? 100}%</span>
                                        </div>
                                        <input 
                                            type="range" min="50" max="150" 
                                            value={currentSettings.loginLayout.plansPos?.scale ?? 100} 
                                            onChange={(e) => updateLocalLayoutPos('plansPos', { scale: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="text-xs text-blue-400 font-bold uppercase flex items-center gap-2"><Globe size={14}/> Redes Sociais</h4>
                                    <label className="text-[10px] bg-slate-800 px-2 py-1 rounded cursor-pointer">
                                        <input type="checkbox" checked={currentSettings.loginLayout.socialPos?.visible ?? true} onChange={e => updateLocalLayoutPos('socialPos', { visible: e.target.checked })} className="mr-1"/>
                                        Visível
                                    </label>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Horizontal (X)</span>
                                            <span>{currentSettings.loginLayout.socialPos?.x ?? 50}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.socialPos?.x ?? 50} 
                                            onChange={(e) => updateLocalLayoutPos('socialPos', { x: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-[10px] text-brand-textMuted uppercase font-bold mb-1">
                                            <span>Posição Vertical (Y)</span>
                                            <span>{currentSettings.loginLayout.socialPos?.y ?? 90}%</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="100" 
                                            value={currentSettings.loginLayout.socialPos?.y ?? 90} 
                                            onChange={(e) => updateLocalLayoutPos('socialPos', { y: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="pt-4 border-t border-brand-border">
                    <h3 className="font-bold text-brand-text mb-4 flex items-center gap-2"><Globe size={18}/> Gerenciar Links Sociais</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <select value={newSocialPlatform} onChange={e => setNewSocialPlatform(e.target.value as any)} className="bg-brand-surfaceHighlight border border-brand-border p-2 rounded text-brand-text text-sm outline-none">
                            <option value="INSTAGRAM">Instagram</option>
                            <option value="FACEBOOK">Facebook</option>
                            <option value="TWITTER">Twitter / X</option>
                            <option value="YOUTUBE">YouTube</option>
                            <option value="DISCORD">Discord</option>
                            <option value="WEBSITE">Website</option>
                        </select>
                        <div className="flex gap-2">
                            <input value={newSocialUrl} onChange={e => setNewSocialUrl(e.target.value)} placeholder="URL do link..." className="flex-1 bg-brand-surfaceHighlight border border-brand-border p-2 rounded text-brand-text text-sm outline-none"/>
                            <button onClick={handleAddSocial} className="bg-green-600 hover:bg-green-500 text-white px-4 rounded font-bold text-sm"><Plus/></button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {(currentSettings.socialLinks || []).map((link, index) => (
                            <div key={link.id} className="flex justify-between items-center bg-brand-surfaceHighlight p-3 rounded border border-brand-border">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-bold text-brand-primary uppercase w-20">{link.platform}</span>
                                    <span className="text-xs text-brand-textMuted truncate max-w-[200px]">{link.url}</span>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => handleMoveSocial(index, 'UP')} disabled={index === 0} className="p-1 text-brand-textMuted hover:text-brand-text disabled:opacity-30"><ArrowUp size={14}/></button>
                                    <button onClick={() => handleMoveSocial(index, 'DOWN')} disabled={index === (currentSettings.socialLinks.length - 1)} className="p-1 text-brand-textMuted hover:text-brand-text disabled:opacity-30"><ArrowDown size={14}/></button>
                                    <button onClick={() => handleRemoveSocial(link.id)} className="p-1 text-red-500 hover:text-red-400 ml-2"><Trash2 size={14}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-brand-border">
                    <h3 className="text-red-500 font-bold mb-2">Zona de Perigo</h3>
                    <button 
                        onClick={() => {
                            if(window.confirm('TEM CERTEZA? Isso apagará TODOS os torneios, times e jogadores e criará dados de exemplo. Ação irreversível.')) {
                                if (onSeedData) onSeedData();
                            }
                        }}
                        className="bg-red-900/50 hover:bg-red-700 text-red-200 border border-red-800 px-4 py-3 rounded flex items-center gap-2"
                    >
                        <Trash2 size={18} /> 🛠️ Gerar Dados de Teste (Reset)
                    </button>
                </div>
             </div>
        </div>
      )}

      {activeTab === 'organizers' && (
          <div className="space-y-8 animate-in fade-in">
              {/* Organizers content */}
              {pendingOrganizers.length > 0 && (
                  <div className="bg-yellow-900/20 border-l-4 border-yellow-500 p-6 rounded-r-xl">
                      <h3 className="text-xl font-bold text-yellow-500 mb-4 flex items-center gap-2">
                          <Shield /> Aprovações Pendentes ({pendingOrganizers.length})
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {pendingOrganizers.map(org => (
                              <div key={org.id} className="bg-brand-surfaceHighlight border border-yellow-700/50 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4">
                                  <div>
                                      <p className="font-bold text-brand-text text-lg">{org.name}</p>
                                      <p className="text-brand-textMuted text-sm">@{org.username} • {org.email || 'Sem email'}</p>
                                      <div className="flex gap-2 mt-2">
                                          <span className="bg-black text-white text-[10px] px-2 py-1 rounded border border-brand-border">{org.plan || 'FREE'}</span>
                                      </div>
                                  </div>
                                  <div className="flex gap-2">
                                      <button onClick={() => onApproveOrganizer(org.id)} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-bold flex items-center gap-1 text-sm shadow-lg"><Check size={16} /> Aprovar</button>
                                      <button onClick={() => onRejectOrganizer(org.id)} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded font-bold flex items-center gap-1 text-sm shadow-lg"><X size={16} /> Rejeitar</button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              <div className="bg-brand-surface p-6 rounded-xl border border-brand-border">
                  <h3 className="text-xl font-bold text-brand-text mb-6 flex items-center gap-2"><Users /> Organizadores Ativos</h3>
                  <div className="overflow-x-auto">
                      <table className="w-full text-left">
                          <thead className="bg-brand-surfaceHighlight text-brand-textMuted uppercase text-xs">
                              <tr>
                                  <th className="p-4">Nome / Usuário</th>
                                  <th className="p-4">Plano</th>
                                  <th className="p-4">Status</th>
                                  <th className="p-4 text-right">Ações</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-border">
                              {activeOrganizers.map(org => (
                                  <tr key={org.id} className="hover:bg-brand-surfaceHighlight transition-colors">
                                      <td className="p-4">
                                          <div className="font-bold text-brand-text">{org.name}</div>
                                          <div className="text-xs text-brand-textMuted">@{org.username}</div>
                                      </td>
                                      <td className="p-4">
                                          <span className={`px-2 py-1 rounded text-[10px] font-bold border ${org.plan === 'ELITE' ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50' : org.plan === 'PRO' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'bg-slate-700 text-slate-300 border-slate-600'}`}>{org.plan}</span>
                                      </td>
                                      <td className="p-4"><span className={`flex items-center gap-1 text-xs font-bold ${org.status === 'APPROVED' ? 'text-green-500' : 'text-red-500'}`}>{org.status}</span></td>
                                      <td className="p-4 text-right">
                                          <button onClick={() => { if(window.confirm('Excluir?')) onDeleteUser(org.id) }} className="text-red-500 hover:text-white bg-red-900/20 hover:bg-red-600 p-2 rounded transition-colors"><Trash2 size={16} /></button>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      )}
      
      {activeTab === 'tournaments' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-6 flex items-center gap-2"><Trophy /> Gerenciar Todos os Campeonatos</h2>
              <div className="grid grid-cols-1 gap-4">
                  {(state.tournaments || []).map(t => (
                      <div key={t.id} className="flex justify-between items-center bg-brand-surfaceHighlight p-4 rounded-lg border border-brand-border">
                          <div>
                              <h4 className="font-bold text-brand-text text-lg">{t.name}</h4>
                              <p className="text-brand-textMuted text-sm">Org: {(state.users || []).find(u => u.id === t.organizerId)?.name || 'Desconhecido'} • {t.format}</p>
                          </div>
                          <div className="flex gap-2">
                              <button onClick={() => { if(window.confirm('Resetar?')) onResetTournament(t.id) }} className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1"><RefreshCw size={14}/> Resetar</button>
                              <button onClick={() => { if(window.confirm('Excluir?')) onDeleteTournament(t.id) }} className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1"><Trash2 size={14}/> Excluir</button>
                          </div>
                      </div>
                  ))}
                  {(state.tournaments || []).length === 0 && <p className="text-brand-textMuted">Nenhum campeonato criado.</p>}
              </div>
          </div>
      )}

      {activeTab === 'mods' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-6">Moderadores do Sistema</h2>
              <form onSubmit={handleCreateMod} className="bg-brand-surfaceHighlight p-4 rounded-lg border border-brand-border mb-8 flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 w-full"><label className="text-xs text-brand-textMuted uppercase">Nome</label><input value={modName} onChange={e=>setModName(e.target.value)} className="w-full bg-black border border-brand-border p-2 rounded text-white" required/></div>
                  <div className="flex-1 w-full"><label className="text-xs text-brand-textMuted uppercase">Usuário</label><input value={modUser} onChange={e=>setModUser(e.target.value)} className="w-full bg-black border border-brand-border p-2 rounded text-white" required/></div>
                  <div className="flex-1 w-full"><label className="text-xs text-brand-textMuted uppercase">Senha</label><input value={modPass} onChange={e=>setModPass(e.target.value)} className="w-full bg-black border border-brand-border p-2 rounded text-white" required/></div>
                  <button type="submit" className="bg-brand-primary text-white font-bold px-6 py-2 rounded h-10 hover:bg-red-700">Criar</button>
              </form>
              <div className="space-y-2">
                  {(state.users || []).filter(u => u.role === UserRole.MODERATOR).map(mod => (
                      <div key={mod.id} className="flex justify-between items-center bg-brand-surfaceHighlight p-3 rounded border border-brand-border">
                          <div><span className="text-brand-text font-bold">{mod.name}</span> <span className="text-brand-textMuted text-sm">(@{mod.username})</span></div>
                          <button onClick={() => onDeleteUser(mod.id)} className="text-red-500 hover:text-white"><Trash2 size={18}/></button>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {activeTab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in">
              {Object.values(state.planConfigs || {}).map((plan: PlanConfig) => {
                  const localPlan = getPlanConfig(plan.type);
                  return (
                      <div key={plan.type} className="bg-brand-surface p-6 rounded-xl border border-brand-border">
                          <h3 className="text-xl font-bold text-brand-text mb-4 border-b border-brand-border pb-2 flex justify-between">{plan.type} <Tag size={18} className="text-brand-primary"/></h3>
                          <div className="space-y-3 mb-4">
                              <div><label className="text-xs text-brand-textMuted">Nome Exibição</label><input value={localPlan.name || ''} onChange={(e) => handlePlanEditChange(plan.type, 'name', e.target.value)} className="w-full bg-black border border-brand-border p-1 rounded text-white text-sm" /></div>
                              <div><label className="text-xs text-brand-textMuted">Preço</label><input value={localPlan.price || ''} onChange={(e) => handlePlanEditChange(plan.type, 'price', e.target.value)} className="w-full bg-black border border-brand-border p-1 rounded text-white text-sm" /></div>
                              <div className="grid grid-cols-2 gap-2">
                                  <div><label className="text-xs text-brand-textMuted">Max Grupos</label><input type="number" value={localPlan.maxGroups || 0} onChange={(e) => handlePlanEditChange(plan.type, 'maxGroups', parseInt(e.target.value))} className="w-full bg-black border border-brand-border p-1 rounded text-white text-sm" /></div>
                                  <div><label className="text-xs text-brand-textMuted">Max Times</label><input type="number" value={localPlan.maxTeams || 0} onChange={(e) => handlePlanEditChange(plan.type, 'maxTeams', parseInt(e.target.value))} className="w-full bg-black border border-brand-border p-1 rounded text-white text-sm" /></div>
                              </div>
                          </div>
                      </div>
                  )
              })}
          </div>
      )}

      {activeTab === 'ads' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-6">Gerenciar Anúncios (Login)</h2>
              <form onSubmit={handleAddAd} className="bg-brand-surfaceHighlight p-4 rounded-lg border border-brand-border mb-8 space-y-4">
                  <input value={adTitle} onChange={e=>setAdTitle(e.target.value)} placeholder="Título do Anúncio" className="w-full bg-black border border-brand-border p-2 rounded text-white" required/>
                  <div className="flex gap-2">
                      <input value={adImage} onChange={e=>setAdImage(e.target.value)} placeholder="URL da Imagem" className="flex-1 bg-black border border-brand-border p-2 rounded text-white" required/>
                      <label className="bg-brand-surface hover:bg-brand-surfaceHighlight text-white px-3 rounded flex items-center justify-center cursor-pointer border border-brand-border"><Upload size={18}/> <input type="file" hidden onChange={handleAdImageUpload}/></label>
                  </div>
                  <input value={adLink} onChange={e=>setAdLink(e.target.value)} placeholder="Link de Destino (Opcional)" className="w-full bg-black border border-brand-border p-2 rounded text-white"/>
                  <button type="submit" className="bg-green-600 text-white font-bold px-6 py-2 rounded hover:bg-green-500 w-full">Adicionar Banner</button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(state.ads || []).map(ad => (
                      <div key={ad.id} className="bg-brand-surfaceHighlight rounded-lg overflow-hidden border border-brand-border relative group">
                          <img src={ad.imageUrl} className="w-full h-32 object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                          <div className="p-3 absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm flex justify-between items-center">
                              <span className="text-white font-bold text-sm truncate">{ad.title}</span>
                              <button onClick={() => onDeleteAd(ad.id)} className="text-red-500 hover:text-white"><Trash2 size={16}/></button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {activeTab === 'news' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-6">Notícias e Promoções</h2>
              <form onSubmit={handleAddNews} className="bg-brand-surfaceHighlight p-4 rounded-lg border border-brand-border mb-8 space-y-4">
                  <input value={newsTitle} onChange={e=>setNewsTitle(e.target.value)} placeholder="Título da Notícia" className="w-full bg-black border border-brand-border p-2 rounded text-white" required/>
                  <textarea value={newsContent} onChange={e=>setNewsContent(e.target.value)} placeholder="Conteúdo..." className="w-full bg-black border border-brand-border p-2 rounded text-white h-24" required/>
                  <select value={newsType} onChange={e=>setNewsType(e.target.value as any)} className="w-full bg-black border border-brand-border p-2 rounded text-white">
                      <option value="INFO">Informação</option>
                      <option value="PROMO">Promoção</option>
                      <option value="ALERT">Alerta</option>
                  </select>
                  <button type="submit" className="bg-blue-600 text-white font-bold px-6 py-2 rounded hover:bg-blue-500 w-full">Publicar Notícia</button>
              </form>
              <div className="space-y-3">
                  {(state.news || []).map(item => (
                      <div key={item.id} className="bg-brand-surfaceHighlight p-4 rounded border border-brand-border flex justify-between items-start">
                          <div>
                              <div className="flex items-center gap-2 mb-1">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${item.type === 'PROMO' ? 'bg-green-900 text-green-300' : item.type === 'ALERT' ? 'bg-red-900 text-red-300' : 'bg-blue-900 text-blue-300'}`}>{item.type}</span>
                                  <span className="text-xs text-brand-textMuted">{new Date(item.date).toLocaleDateString()}</span>
                              </div>
                              <h4 className="text-brand-text font-bold">{item.title}</h4>
                              <p className="text-brand-textMuted text-sm mt-1">{item.content}</p>
                          </div>
                          <button onClick={() => onDeleteNews(item.id)} className="text-brand-textMuted hover:text-red-500"><Trash2 size={18}/></button>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {activeTab === 'official' && (
          <div className="bg-brand-surface p-6 rounded-xl border border-brand-border animate-in fade-in">
              <h2 className="text-xl font-bold text-brand-text mb-6">Promover Campeonatos Oficiais</h2>
              <div className="space-y-2">
                  {(state.tournaments || []).map(t => (
                      <div key={t.id} className={`flex justify-between items-center p-4 rounded-lg border transition-all ${t.isOfficial ? 'bg-yellow-900/20 border-yellow-500' : 'bg-brand-surfaceHighlight border-brand-border'}`}>
                          <div>
                              <h4 className={`font-bold text-lg ${t.isOfficial ? 'text-yellow-500' : 'text-brand-text'}`}>{t.name}</h4>
                              <p className="text-brand-textMuted text-sm">{t.format} • {t.sport}</p>
                          </div>
                          <button onClick={() => onToggleOfficialTournament(t.id)} className={`px-4 py-2 rounded font-bold text-sm flex items-center gap-2 ${t.isOfficial ? 'bg-brand-surface border border-brand-border text-brand-textMuted hover:text-brand-text' : 'bg-yellow-500 text-black hover:bg-yellow-400'}`}>
                              {t.isOfficial ? <><X size={16}/> Remover Oficial</> : <><Crown size={16}/> Tornar Oficial</>}
                          </button>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* --- SAVE CHANGES FIXED FOOTER --- */}
      {showSuccess && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-2xl z-[60] flex items-center gap-2 animate-in slide-in-from-bottom-10 fade-in">
              <Check size={20}/> <span className="font-bold">Alterações salvas com sucesso.</span>
          </div>
      )}

      {hasChanges && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-brand-surface/90 backdrop-blur-md border-t border-brand-primary/50 flex flex-col md:flex-row justify-between items-center gap-4 z-50 shadow-[0_-5px_20px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-500/20 rounded-full text-yellow-400 animate-pulse"><AlertTriangle size={24}/></div>
                  <div>
                      <h4 className="text-brand-text font-bold text-lg">Alterações Pendentes</h4>
                      <p className="text-brand-textMuted text-sm">Você tem modificações não salvas no painel.</p>
                  </div>
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                  <button 
                      onClick={() => {
                          setPendingSettings({});
                          setEditingPlans({});
                          setHasChanges(false);
                      }}
                      className="px-6 py-3 rounded-xl font-bold text-brand-textMuted hover:text-brand-text hover:bg-white/10 transition-colors w-full md:w-auto"
                  >
                      Descartar
                  </button>
                  <button 
                      onClick={handleSaveChanges}
                      className="px-8 py-3 bg-brand-primary hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-brand-primary/20 transform hover:scale-105 transition-all w-full md:w-auto flex items-center justify-center gap-2"
                  >
                      <Save size={20}/> Salvar Alterações
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;

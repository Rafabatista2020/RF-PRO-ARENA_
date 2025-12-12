
import React, { useState, useMemo } from 'react';
import { Tournament, Team, Player, User, UserRole } from '../types';
import { Trophy, Award, Shield, Star, Edit, Save, X, Check, Crown } from '../components/Icons';

interface StatsProps {
  tournaments: Tournament[];
  teams: Team[];
  players: Player[];
  onUpdatePlayer?: (playerId: string, updates: Partial<Player>) => void;
  currentUser?: User;
}

const Stats: React.FC<StatsProps> = ({ tournaments, teams, players, onUpdatePlayer, currentUser }) => {
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(tournaments[0]?.id || '');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingFilterTeamId, setRatingFilterTeamId] = useState('');
  
  const selectedTournament = tournaments.find(t => t.id === selectedTournamentId);

  const canEdit = currentUser && (currentUser.role === UserRole.ORGANIZER || currentUser.role === UserRole.ADMIN) && selectedTournament?.organizerId === currentUser.id;

  // Filter players by selected tournament
  const tournamentPlayers = useMemo(() => {
    if (!selectedTournamentId) return [];
    
    // Find all teams in this tournament
    const tournamentTeamIds = teams
        .filter(t => t.tournamentId === selectedTournamentId)
        .map(t => t.id);

    // Filter players belonging to those teams
    return players.filter(p => tournamentTeamIds.includes(p.teamId));
  }, [selectedTournamentId, teams, players]);

  const topScorers = useMemo(() => {
    return [...tournamentPlayers]
        .sort((a, b) => b.goals - a.goals)
        .slice(0, 10)
        .filter(p => p.goals > 0);
  }, [tournamentPlayers]);

  const topAssists = useMemo(() => {
    return [...tournamentPlayers]
        .sort((a, b) => b.assists - a.assists)
        .slice(0, 10)
        .filter(p => p.assists > 0);
  }, [tournamentPlayers]);

  const topMvps = useMemo(() => {
    return [...tournamentPlayers]
        .sort((a, b) => b.mvps - a.mvps)
        .slice(0, 10)
        .filter(p => p.mvps > 0);
  }, [tournamentPlayers]);

  const topRatings = useMemo(() => {
      return [...tournamentPlayers]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10)
        .filter(p => (p.rating || 0) > 0);
  }, [tournamentPlayers]);

  const getTeam = (teamId: string) => teams.find(t => t.id === teamId);

  const handleRatingChange = (playerId: string, val: string) => {
      const numVal = parseFloat(val);
      if (isNaN(numVal) || numVal < 0 || numVal > 10) return;
      if (onUpdatePlayer) {
          onUpdatePlayer(playerId, { rating: numVal });
      }
  };

  const playersToEdit = useMemo(() => {
      if (!ratingFilterTeamId) return tournamentPlayers;
      return tournamentPlayers.filter(p => p.teamId === ratingFilterTeamId);
  }, [tournamentPlayers, ratingFilterTeamId]);

  const getRatingColor = (rating: number) => {
      if (rating >= 8.5) return 'text-green-500';
      if (rating >= 7.0) return 'text-blue-400';
      if (rating >= 5.0) return 'text-yellow-500';
      return 'text-red-500';
  };

  return (
    <div className="p-8">
        <style>{`
            @keyframes shimmerGold {
                0% { background-position: 200% center; }
                100% { background-position: -200% center; }
            }
            .stat-leader-row {
                background: linear-gradient(110deg, rgba(234, 179, 8, 0.05) 30%, rgba(234, 179, 8, 0.2) 45%, rgba(234, 179, 8, 0.05) 60%);
                background-size: 200% 100%;
                animation: shimmerGold 4s linear infinite;
                border-left: 3px solid #eab308;
                box-shadow: inset 0 0 15px rgba(234, 179, 8, 0.05);
            }
            .stat-leader-row td {
                color: #fef08a !important;
                text-shadow: 0 0 10px rgba(234, 179, 8, 0.3);
            }
            .leader-crown {
                filter: drop-shadow(0 0 5px rgba(234, 179, 8, 0.8));
                animation: pulse 2s infinite;
            }
        `}</style>

        {/* Header Section with Dropdown */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-brand-text flex items-center gap-2">
                    CENTRAL DE ESTATÍSTICA 
                    {selectedTournament && (
                        <>
                            <span className="text-brand-textMuted">-</span>
                            <span className="text-brand-primary uppercase">{selectedTournament.name}</span>
                        </>
                    )}
                </h1>
                <p className="text-brand-textMuted mt-1">
                    Ranking global com performance detalhada dos atletas.
                </p>
            </div>

            <div className="w-full md:w-64">
                <label className="text-xs text-brand-textMuted uppercase font-bold mb-1 block">Selecionar Torneio</label>
                <select 
                    value={selectedTournamentId}
                    onChange={(e) => setSelectedTournamentId(e.target.value)}
                    className="w-full bg-brand-surface border border-brand-border rounded-lg p-3 text-brand-text focus:border-brand-primary outline-none shadow-lg"
                >
                    {tournaments.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                    {tournaments.length === 0 && <option value="">Sem campeonatos</option>}
                </select>
            </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            
             {/* Top Ratings (NEW) */}
             <div className="bg-brand-surface rounded-xl border border-brand-border overflow-hidden shadow-lg flex flex-col xl:col-span-2 relative animate-in fade-in slide-in-from-bottom-4">
                <div className="p-4 border-b border-brand-border bg-brand-surfaceHighlight flex items-center justify-between">
                    <div className="flex items-center gap-2">
                         <Star className="text-brand-primary" size={20} fill="currentColor" />
                         <h2 className="font-bold text-brand-text uppercase tracking-wider text-sm">Top 10 - Geral (Nota Média)</h2>
                    </div>
                    {canEdit && (
                        <button 
                            onClick={() => setShowRatingModal(true)}
                            className="bg-brand-primary hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded flex items-center gap-2 font-bold transition-colors"
                        >
                            <Edit size={12} /> Gerenciar Notas
                        </button>
                    )}
                </div>
                <div className="flex-1 overflow-auto max-h-[400px]">
                    <table className="w-full text-left">
                        <thead className="text-xs text-brand-textMuted uppercase bg-black/40 sticky top-0">
                            <tr>
                                <th className="p-3">#</th>
                                <th className="p-3">Nome</th>
                                <th className="p-3 text-center">Posição</th>
                                <th className="p-3 text-center">Partidas (J)</th>
                                <th className="p-3 text-center">MVPs</th>
                                <th className="p-3 text-right">Nota</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {topRatings.map((p, idx) => {
                                const team = getTeam(p.teamId);
                                const isLeader = idx === 0;
                                return (
                                    <tr key={p.id} className={`${isLeader ? 'stat-leader-row' : 'hover:bg-brand-surfaceHighlight/50'} transition-all`}>
                                        <td className="p-3 text-brand-textMuted font-mono text-sm flex items-center gap-2">
                                            {isLeader && <Crown size={14} className="text-yellow-400 leader-crown"/>}
                                            {idx + 1}
                                        </td>
                                        <td className="p-3">
                                            <div className={`text-brand-text font-bold text-sm ${isLeader ? 'text-yellow-200' : ''}`}>{p.name}</div>
                                            <div className="text-xs text-brand-textMuted flex items-center gap-1">
                                                {team?.name}
                                                {team?.logoUrl && <img src={team.logoUrl} className="w-3 h-3 rounded-full" />}
                                            </div>
                                        </td>
                                        <td className="p-3 text-center">
                                            <span className={`bg-brand-surfaceHighlight text-brand-textMuted px-2 py-0.5 rounded text-[10px] font-bold ${isLeader ? 'bg-yellow-900/40 text-yellow-200 border border-yellow-700/50' : ''}`}>{p.position}</span>
                                        </td>
                                        <td className="p-3 text-center text-brand-textMuted font-mono">
                                            {(team?.played || 0) > 0 ? 'NA' : 0} 
                                        </td> 
                                        <td className="p-3 text-center text-purple-400 font-bold">{p.mvps}</td>
                                        <td className={`p-3 text-right font-black text-lg ${getRatingColor(p.rating || 0)}`}>
                                            {p.rating?.toFixed(2)}
                                        </td>
                                    </tr>
                                )
                            })}
                            {topRatings.length === 0 && (
                                <tr><td colSpan={6} className="p-8 text-center text-brand-textMuted text-sm">Nenhuma nota registrada neste campeonato.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Scorers */}
            <div className="bg-brand-surface rounded-xl border border-brand-border overflow-hidden shadow-lg flex flex-col">
                <div className="p-4 border-b border-brand-border bg-brand-surfaceHighlight flex items-center gap-2">
                    <Trophy className="text-yellow-500" size={20} />
                    <h2 className="font-bold text-brand-text uppercase tracking-wider text-sm">Top 10 - Artilheiros</h2>
                </div>
                <div className="flex-1 overflow-auto max-h-[300px]">
                    <table className="w-full text-left">
                        <thead className="text-xs text-brand-textMuted uppercase bg-black/40 sticky top-0">
                            <tr>
                                <th className="p-3">#</th>
                                <th className="p-3">Nome</th>
                                <th className="p-3 text-right">Gols</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {topScorers.map((p, idx) => {
                                const team = getTeam(p.teamId);
                                const isLeader = idx === 0;
                                return (
                                    <tr key={p.id} className={`${isLeader ? 'stat-leader-row' : 'hover:bg-brand-surfaceHighlight/50'} transition-all`}>
                                        <td className="p-3 text-brand-textMuted font-mono text-sm flex items-center gap-2">
                                            {isLeader && <Crown size={14} className="text-yellow-400 leader-crown"/>}
                                            {idx + 1}
                                        </td>
                                        <td className="p-3">
                                            <div className="text-brand-text font-bold text-sm">{p.name}</div>
                                            <div className="text-xs text-brand-textMuted flex items-center gap-1">
                                                {team?.name}
                                                <span className={`bg-brand-surfaceHighlight text-brand-textMuted px-1 rounded text-[10px] ${isLeader ? 'bg-yellow-900/40 text-yellow-200' : ''}`}>{p.position}</span>
                                            </div>
                                        </td>
                                        <td className={`p-3 text-right font-bold ${isLeader ? 'text-yellow-300 text-lg' : 'text-brand-primary'}`}>{p.goals}</td>
                                    </tr>
                                )
                            })}
                            {topScorers.length === 0 && (
                                <tr><td colSpan={3} className="p-6 text-center text-brand-textMuted text-sm">Sem dados registrados.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Assists */}
            <div className="bg-brand-surface rounded-xl border border-brand-border overflow-hidden shadow-lg flex flex-col">
                <div className="p-4 border-b border-brand-border bg-brand-surfaceHighlight flex items-center gap-2">
                    <Trophy className="text-blue-500" size={20} />
                    <h2 className="font-bold text-brand-text uppercase tracking-wider text-sm">Top 10 - Assistentes</h2>
                </div>
                <div className="flex-1 overflow-auto max-h-[300px]">
                    <table className="w-full text-left">
                        <thead className="text-xs text-brand-textMuted uppercase bg-black/40 sticky top-0">
                            <tr>
                                <th className="p-3">#</th>
                                <th className="p-3">Nome</th>
                                <th className="p-3 text-right">Assis</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {topAssists.map((p, idx) => {
                                const team = getTeam(p.teamId);
                                const isLeader = idx === 0;
                                return (
                                    <tr key={p.id} className={`${isLeader ? 'stat-leader-row' : 'hover:bg-brand-surfaceHighlight/50'} transition-all`}>
                                        <td className="p-3 text-brand-textMuted font-mono text-sm flex items-center gap-2">
                                            {isLeader && <Crown size={14} className="text-yellow-400 leader-crown"/>}
                                            {idx + 1}
                                        </td>
                                        <td className="p-3">
                                            <div className="text-brand-text font-bold text-sm">{p.name}</div>
                                            <div className="text-xs text-brand-textMuted flex items-center gap-1">
                                                {team?.name}
                                                <span className={`bg-brand-surfaceHighlight text-brand-textMuted px-1 rounded text-[10px] ${isLeader ? 'bg-yellow-900/40 text-yellow-200' : ''}`}>{p.position}</span>
                                            </div>
                                        </td>
                                        <td className={`p-3 text-right font-bold ${isLeader ? 'text-blue-200 text-lg' : 'text-blue-400'}`}>{p.assists}</td>
                                    </tr>
                                )
                            })}
                            {topAssists.length === 0 && (
                                <tr><td colSpan={3} className="p-6 text-center text-brand-textMuted text-sm">Sem dados registrados.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

             {/* Top MVP */}
             <div className="bg-brand-surface rounded-xl border border-brand-border overflow-hidden shadow-lg flex flex-col xl:col-span-2">
                <div className="p-4 border-b border-brand-border bg-brand-surfaceHighlight flex items-center gap-2">
                    <Award className="text-purple-500" size={20} />
                    <h2 className="font-bold text-brand-text uppercase tracking-wider text-sm">Top 10 - MVPs</h2>
                </div>
                <div className="flex-1 overflow-auto max-h-[300px]">
                    <table className="w-full text-left">
                        <thead className="text-xs text-brand-textMuted uppercase bg-black/40 sticky top-0">
                            <tr>
                                <th className="p-3">#</th>
                                <th className="p-3">Nome</th>
                                <th className="p-3">Time</th>
                                <th className="p-3 text-right">MVPs</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {topMvps.map((p, idx) => {
                                const team = getTeam(p.teamId);
                                const isLeader = idx === 0;
                                return (
                                    <tr key={p.id} className={`${isLeader ? 'stat-leader-row' : 'hover:bg-brand-surfaceHighlight/50'} transition-all`}>
                                        <td className="p-3 text-brand-textMuted font-mono text-sm flex items-center gap-2">
                                            {isLeader && <Crown size={14} className="text-yellow-400 leader-crown"/>}
                                            {idx + 1}
                                        </td>
                                        <td className="p-3">
                                            <div className="text-brand-text font-bold text-sm">{p.name}</div>
                                        </td>
                                        <td className="p-3 text-xs text-brand-textMuted">{team?.name}</td>
                                        <td className={`p-3 text-right font-bold ${isLeader ? 'text-purple-200 text-lg' : 'text-purple-400'}`}>{p.mvps}</td>
                                    </tr>
                                )
                            })}
                            {topMvps.length === 0 && (
                                <tr><td colSpan={4} className="p-6 text-center text-brand-textMuted text-sm">Sem dados registrados.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

        {/* Rating Edit Modal */}
        {showRatingModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in duration-300">
                 <div className="bg-brand-surface border border-brand-border w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl shadow-2xl">
                     <div className="p-4 border-b border-brand-border flex justify-between items-center bg-brand-surfaceHighlight rounded-t-2xl">
                        <h2 className="text-lg font-bold text-brand-text flex items-center gap-2">
                            <Edit className="text-brand-primary" size={20}/> Gerenciar Notas (0.0 - 10.0)
                        </h2>
                        <button onClick={() => setShowRatingModal(false)} className="text-brand-textMuted hover:text-brand-text"><X size={20}/></button>
                    </div>

                    <div className="p-4 border-b border-brand-border bg-brand-surfaceHighlight/50">
                        <label className="text-xs text-brand-textMuted uppercase font-bold mb-1 block">Filtrar por Time</label>
                        <select 
                            value={ratingFilterTeamId}
                            onChange={(e) => setRatingFilterTeamId(e.target.value)}
                            className="w-full bg-brand-surface border border-brand-border rounded p-2 text-brand-text focus:border-brand-primary outline-none"
                        >
                            <option value="">Todos os Times</option>
                            {teams.filter(t => t.tournamentId === selectedTournamentId).map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {playersToEdit.map(p => {
                            const team = getTeam(p.teamId);
                            return (
                                <div key={p.id} className="flex items-center justify-between bg-brand-surfaceHighlight p-3 rounded border border-brand-border hover:border-brand-primary/50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded bg-brand-surface flex items-center justify-center text-brand-textMuted font-bold text-xs border border-brand-border">
                                            {p.position}
                                        </div>
                                        <div>
                                            <p className="text-brand-text font-bold text-sm">{p.name}</p>
                                            <p className="text-xs text-brand-textMuted">{team?.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-brand-textMuted uppercase font-bold">Nota:</span>
                                        <input 
                                            type="number"
                                            min="0" max="10" step="0.1"
                                            value={p.rating || ''}
                                            onChange={(e) => handleRatingChange(p.id, e.target.value)}
                                            className={`w-20 bg-black border border-brand-border rounded p-1 text-center font-bold focus:border-brand-primary outline-none ${getRatingColor(p.rating || 0)}`}
                                            placeholder="0.0"
                                        />
                                    </div>
                                </div>
                            )
                        })}
                        {playersToEdit.length === 0 && <p className="text-center text-brand-textMuted py-4">Nenhum jogador encontrado.</p>}
                    </div>

                    <div className="p-4 border-t border-brand-border bg-brand-surfaceHighlight flex justify-end">
                        <button onClick={() => setShowRatingModal(false)} className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded flex items-center gap-2 shadow-lg">
                            <Check size={18} /> Concluir e Salvar
                        </button>
                    </div>
                 </div>
            </div>
        )}
    </div>
  );
};

export default Stats;

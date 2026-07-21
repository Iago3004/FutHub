import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import AppHeader from "@/components/AppHeader";
import CompleteProfile from "@/components/CompleteProfile";
import CreateTeamDialog from "@/components/CreateTeamDialog";
import JoinTeamList from "@/components/JoinTeamList";
import { useToast } from "@/components/ui/use-toast";
import { Users, LogIn } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(undefined);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  async function autoJoinTeam(teamId, p, me) {
    try {
      const team = await base44.entities.Team.get(teamId);
      await base44.entities.TeamMember.create({
        team_id: team.id,
        team_name: team.name,
        user_id: me.id,
        user_name: p.full_name,
        email: me.email,
        position: p.position,
        is_creator: false,
      });
      toast({ title: `Você entrou no time "${team.name}"!` });
      navigate("/time");
    } catch {
      toast({ title: "Time não encontrado ou erro ao entrar", variant: "destructive" });
    }
  }

  useEffect(() => {
    async function load() {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const urlParams = new URLSearchParams(window.location.search);
        const teamId = urlParams.get("team");

        const memberships = await base44.entities.TeamMember.filter({ user_id: me.id });
        if (memberships.length > 0) {
          navigate("/time");
          return;
        }

        const profiles = await base44.entities.PlayerProfile.filter({ created_by_id: me.id });
        if (profiles.length === 0) {
          setProfile(null);
          if (teamId) sessionStorage.setItem("pendingTeam", teamId);
          return;
        }

        const p = profiles[0];
        setProfile(p);

        if (teamId) {
          await autoJoinTeam(teamId, p, me);
          return;
        }
      } catch {
        setProfile(null);
      }
    }
    load();
  }, []);

  async function handleProfileDone(p) {
    setProfile(p);
    const pendingTeam = sessionStorage.getItem("pendingTeam");
    if (pendingTeam) {
      sessionStorage.removeItem("pendingTeam");
      autoJoinTeam(pendingTeam, p, user);
    }
  }

  if (!user || profile === undefined) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-green-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (profile === null) {
    return <CompleteProfile user={user} onDone={handleProfileDone} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader profile={profile} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
            Olá, {profile.full_name.split(" ")[0]}!
          </h1>
          <p className="text-slate-500">Você ainda não está em um time. Escolha uma opção:</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <button onClick={() => setShowCreate(true)} className="text-left">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-green-300 transition-all h-full">
              <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Criar Time</h2>
              <p className="text-slate-500 text-sm">Crie um novo time e convide seus amigos.</p>
            </div>
          </button>
          <button onClick={() => setShowJoin(true)} className="text-left">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-green-300 transition-all h-full">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center mb-4">
                <LogIn className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Entrar em Time</h2>
              <p className="text-slate-500 text-sm">Veja os times disponíveis e entre em um.</p>
            </div>
          </button>
        </div>
      </div>
      <CreateTeamDialog open={showCreate} onOpenChange={setShowCreate} profile={profile} user={user} />
      <JoinTeamList open={showJoin} onOpenChange={setShowJoin} profile={profile} user={user} />
    </div>
  );
}
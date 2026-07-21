import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import AppHeader from "@/components/AppHeader";
import EvaluatePlayer from "@/components/EvaluatePlayer";
import DrawTeams from "@/components/DrawTeams";
import ScheduleTab from "@/components/ScheduleTab";
import InviteLinkDialog from "@/components/InviteLinkDialog";
import { getPositionLabel, getMemberAverageScore } from "@/lib/teamUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { Users, Star, Trash2, LogOut, Loader2, UserCheck, UserPlus } from "lucide-react";

export default function TeamPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [membership, setMembership] = useState(null);
  const [evaluating, setEvaluating] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const profiles = await base44.entities.PlayerProfile.filter({ created_by_id: me.id });
        setProfile(profiles[0] || null);

        const memberships = await base44.entities.TeamMember.filter({ user_id: me.id });
        if (memberships.length === 0) {
          navigate("/dashboard");
          return;
        }
        const m = memberships[0];
        setMembership(m);

        const t = await base44.entities.Team.get(m.team_id);
        setTeam(t);

        const teamMembers = await base44.entities.TeamMember.filter({ team_id: m.team_id });
        setMembers(teamMembers);

        const teamRatings = await base44.entities.Rating.filter({ team_id: m.team_id });
        setRatings(teamRatings);
      } catch {
        navigate("/dashboard");
      }
      setLoading(false);
    }
    load();
  }, []);

  async function reloadRatings() {
    const teamRatings = await base44.entities.Rating.filter({ team_id: membership.team_id });
    setRatings(teamRatings);
  }

  async function handleDeleteTeam() {
    setActionLoading(true);
    try {
      await base44.entities.Rating.deleteMany({ team_id: membership.team_id });
      await base44.entities.TeamMember.deleteMany({ team_id: membership.team_id });
      await base44.entities.Game.deleteMany({ team_id: membership.team_id });
      await base44.entities.Team.delete(membership.team_id);
      toast({ title: "Time excluído." });
      navigate("/dashboard");
    } catch {
      toast({ title: "Erro ao excluir time", variant: "destructive" });
    }
    setActionLoading(false);
  }

  async function handleLeaveTeam() {
    setActionLoading(true);
    try {
      await base44.entities.TeamMember.delete(membership.id);
      toast({ title: "Você saiu do time." });
      navigate("/dashboard");
    } catch {
      toast({ title: "Erro ao sair do time", variant: "destructive" });
    }
    setActionLoading(false);
  }

  if (loading || !team) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-green-600 rounded-full animate-spin" />
      </div>
    );
  }

  const isCreator = membership?.is_creator;
  const teammates = members.filter((m) => m.user_id !== user.id);
  const myRatingFor = (memberId) => ratings.find((r) => r.rated_user_id === memberId && r.rated_by_id === user.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader profile={profile} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Team Info */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-lg">⚽</div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 leading-tight">{team.name}</h1>
                  <p className="text-xs text-slate-500">{members.length} jogador(es)</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowInvite(true)}>
                  <UserPlus className="w-4 h-4 mr-1" /> Convidar
                </Button>
                {isCreator ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm" disabled={actionLoading}>
                        {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4 mr-1" /> Excluir</>}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir time?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação irá remover todos os membros, avaliações e jogos do time "{team.name}". Não pode ser desfeito.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteTeam} className="bg-red-600 hover:bg-red-700">Excluir</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" disabled={actionLoading}>
                        {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><LogOut className="w-4 h-4 mr-1" /> Sair</>}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Sair do time?</AlertDialogTitle>
                        <AlertDialogDescription>Você não fará mais parte do time "{team.name}".</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLeaveTeam}>Sair</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="jogadores">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="jogadores">Jogadores</TabsTrigger>
            <TabsTrigger value="avaliacoes">Avaliações</TabsTrigger>
            <TabsTrigger value="sorteio">Sorteio</TabsTrigger>
            <TabsTrigger value="agenda">Agenda</TabsTrigger>
          </TabsList>

          {/* Jogadores */}
          <TabsContent value="jogadores">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="w-5 h-5 text-green-600" /> Jogadores
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-2">
                  {members.map((m) => {
                    const avg = getMemberAverageScore(m.user_id, ratings);
                    return (
                      <div key={m.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                        <div className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold">
                          {m.user_name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-medium text-slate-900 truncate text-sm">{m.user_name}</p>
                            {m.is_creator && <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-700">Criador</Badge>}
                          </div>
                          <p className="text-xs text-slate-500">{getPositionLabel(m.position)}</p>
                        </div>
                        {avg !== null && (
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span className="font-bold text-slate-700">{avg.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Avaliações */}
          <TabsContent value="avaliacoes">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Star className="w-5 h-5 text-green-600" /> Avaliar Jogadores
                </CardTitle>
              </CardHeader>
              <CardContent>
                {members.length <= 1 ? (
                  <p className="text-sm text-slate-400 text-center py-4">Avaliações disponíveis apenas quando o time tiver 2 ou mais jogadores.</p>
                ) : teammates.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">Não há outros jogadores para avaliar.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {teammates.map((m) => {
                      const existing = myRatingFor(m.user_id);
                      const avg = getMemberAverageScore(m.user_id, ratings);
                      return (
                        <div key={m.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                          <div className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold">
                            {m.user_name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-900 truncate text-sm">{m.user_name}</p>
                            <p className="text-xs text-slate-500">
                              {avg !== null ? `Média: ${avg.toFixed(1)}` : "Sem avaliações"}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant={existing ? "secondary" : "default"}
                            onClick={() => setEvaluating(m)}
                            className={existing ? "" : "bg-green-600 hover:bg-green-700"}
                          >
                            {existing ? <><UserCheck className="w-4 h-4 mr-1" /> Avaliado</> : "Avaliar"}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sorteio */}
          <TabsContent value="sorteio">
            {members.length >= 2 ? (
              <DrawTeams members={members} ratings={ratings} />
            ) : (
              <Card>
                <CardContent className="py-10 text-center text-slate-400">
                  <p className="text-sm">É preciso 2 ou mais jogadores para sortear times.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Agenda */}
          <TabsContent value="agenda">
            <ScheduleTab team={team} members={members} user={user} />
          </TabsContent>
        </Tabs>
      </div>

      <EvaluatePlayer
        open={!!evaluating}
        onOpenChange={(v) => !v && setEvaluating(null)}
        teammate={evaluating}
        currentUserId={user.id}
        currentUserName={profile?.full_name || "Usuário"}
        teamId={membership?.team_id}
        existingRating={evaluating ? myRatingFor(evaluating.user_id) : null}
        onSaved={reloadRatings}
      />

      <InviteLinkDialog open={showInvite} onOpenChange={setShowInvite} team={team} />
    </div>
  );
}
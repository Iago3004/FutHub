import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Users } from "lucide-react";

export default function JoinTeamList({ open, onOpenChange, profile, user }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    base44.entities.Team.list("-created_date", 50)
      .then(setTeams)
      .catch(() => toast({ title: "Erro ao carregar times", variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [open]);

  async function handleJoin(team) {
    setJoining(team.id);
    try {
      await base44.entities.TeamMember.create({
        team_id: team.id,
        team_name: team.name,
        user_id: user.id,
        user_name: profile.full_name,
        email: user.email,
        position: profile.position,
        is_creator: false,
      });
      toast({ title: `Você entrou no time "${team.name}"!` });
      onOpenChange(false);
      navigate("/time");
    } catch {
      toast({ title: "Erro ao entrar no time", variant: "destructive" });
    }
    setJoining(null);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Entrar em um time</DialogTitle>
          <DialogDescription>Escolha um time disponível para entrar.</DialogDescription>
        </DialogHeader>
        <div className="max-h-80 overflow-y-auto space-y-2 py-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
            </div>
          ) : teams.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhum time disponível ainda.</p>
              <p className="text-xs">Seja o primeiro a criar um!</p>
            </div>
          ) : (
            teams.map((team) => (
              <div key={team.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:border-green-300 transition">
                <div>
                  <p className="font-semibold text-slate-900">{team.name}</p>
                  {team.description && <p className="text-xs text-slate-500">{team.description}</p>}
                </div>
                <Button size="sm" disabled={joining === team.id} onClick={() => handleJoin(team)} className="bg-green-600 hover:bg-green-700">
                  {joining === team.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
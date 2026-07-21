import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import CreateGameDialog from "@/components/CreateGameDialog";
import { Calendar, MapPin, Clock, Mail, Trash2, Loader2, CalendarPlus } from "lucide-react";
import moment from "moment";

const DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function ScheduleTab({ team, members, user }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [sending, setSending] = useState(null);
  const [deleting, setDeleting] = useState(null);

  async function loadGames() {
    setLoading(true);
    try {
      const teamGames = await base44.entities.Game.filter({ team_id: team.id }, "-game_date");
      setGames(teamGames);
    } catch {}
    setLoading(false);
  }

  useEffect(() => {
    loadGames();
  }, []);

  async function handleSendInvites(game) {
    setSending(game.id);
    try {
      const dateStr = moment(game.game_date).format("DD/MM/YYYY");
      const link = `${window.location.origin}/jogo/${game.id}`;
      const recurringText = game.recurring_day != null ? `\nRepete toda ${DAYS[game.recurring_day]}` : "";
      const body = `Olá!\n\nVocê foi convidado para um jogo do time "${team.name}".\n\nData: ${dateStr}\nHorário: ${game.game_time}\nLocal: ${game.location}${recurringText}\n\nConfirme sua presença no link:\n${link}`;

      let sent = 0;
      for (const member of members) {
        if (member.email && member.user_id !== user.id) {
          await base44.integrations.Core.SendEmail({
            to: member.email,
            subject: `Convite: Jogo do ${team.name}`,
            body,
          });
          sent++;
        }
      }
      toast({ title: `Convites enviados para ${sent} jogador(es)!` });
    } catch {
      toast({ title: "Erro ao enviar convites", variant: "destructive" });
    }
    setSending(null);
  }

  async function handleDeleteGame(game) {
    setDeleting(game.id);
    try {
      await base44.entities.Attendance.deleteMany({ game_id: game.id });
      await base44.entities.Game.delete(game.id);
      toast({ title: "Jogo excluído." });
      loadGames();
    } catch {
      toast({ title: "Erro ao excluir jogo", variant: "destructive" });
    }
    setDeleting(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button onClick={() => setShowCreate(true)} className="bg-green-600 hover:bg-green-700">
          <CalendarPlus className="w-4 h-4 mr-1" /> Criar Jogo
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : games.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-slate-400">
            <Calendar className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum jogo agendado ainda.</p>
            <p className="text-xs">Crie um jogo para enviar convites!</p>
          </CardContent>
        </Card>
      ) : (
        games.map((game) => (
          <Card key={game.id}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  {game.title && <h3 className="font-bold text-slate-900">{game.title}</h3>}
                  <div className="space-y-1 mt-1">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="w-4 h-4 text-green-600" />
                      {moment(game.game_date).format("DD/MM/YYYY")}
                      {game.recurring_day != null && (
                        <Badge variant="secondary" className="text-xs ml-1">Toda {DAYS[game.recurring_day]}</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock className="w-4 h-4 text-green-600" /> {game.game_time}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin className="w-4 h-4 text-green-600" /> {game.location}
                    </div>
                  </div>
                </div>
                {game.creator_id === user.id && (
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteGame(game)} disabled={deleting === game.id}>
                    {deleting === game.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 text-red-500" />}
                  </Button>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" onClick={() => navigate(`/jogo/${game.id}`)}>
                  Ver Confirmações
                </Button>
                <Button size="sm" onClick={() => handleSendInvites(game)} disabled={sending === game.id} className="bg-green-600 hover:bg-green-700">
                  {sending === game.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Mail className="w-4 h-4 mr-1" /> Enviar Convites</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}

      <CreateGameDialog open={showCreate} onOpenChange={setShowCreate} team={team} user={user} onCreated={loadGames} />
    </div>
  );
}
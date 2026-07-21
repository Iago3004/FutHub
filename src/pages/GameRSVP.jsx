import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Calendar, Clock, MapPin, Check, X, ArrowLeft, Loader2, CheckCircle2, XCircle } from "lucide-react";
import moment from "moment";

const DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function GameRSVP() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    try {
      const me = await base44.auth.me();
      setUser(me);
      const profiles = await base44.entities.PlayerProfile.filter({ created_by_id: me.id });
      setProfile(profiles[0] || null);
      const g = await base44.entities.Game.get(gameId);
      setGame(g);
      const att = await base44.entities.Attendance.filter({ game_id: gameId });
      setAttendances(att);
    } catch {
      toast({ title: "Jogo não encontrado", variant: "destructive" });
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [gameId]);

  async function handleRSVP(status) {
    setSubmitting(true);
    try {
      const existing = attendances.find((a) => a.user_id === user.id);
      if (existing) {
        await base44.entities.Attendance.update(existing.id, { status });
      } else {
        await base44.entities.Attendance.create({
          game_id: gameId,
          user_id: user.id,
          user_name: profile?.full_name || user.full_name || "Jogador",
          status,
        });
      }
      toast({ title: status === "confirmado" ? "Presença confirmada!" : "Presença recusada." });
      const att = await base44.entities.Attendance.filter({ game_id: gameId });
      setAttendances(att);
    } catch {
      toast({ title: "Erro ao confirmar", variant: "destructive" });
    }
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500">Jogo não encontrado.</p>
      </div>
    );
  }

  const myAttendance = attendances.find((a) => a.user_id === user.id);
  const confirmed = attendances.filter((a) => a.status === "confirmado");
  const declined = attendances.filter((a) => a.status === "recusado");

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader profile={profile} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/time")} className="mb-2">
          <ArrowLeft className="w-4 h-4 mr-1" /> Voltar para o time
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{game.title || "Jogo"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-5 h-5 text-green-600" />
              {moment(game.game_date).format("DD/MM/YYYY")}
              {game.recurring_day != null && (
                <Badge variant="secondary" className="ml-1">Toda {DAYS[game.recurring_day]}</Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Clock className="w-5 h-5 text-green-600" /> {game.game_time}
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="w-5 h-5 text-green-600" /> {game.location}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="font-semibold text-slate-900 mb-3">Você vai comparecer?</p>
            <div className="flex gap-3">
              <Button
                onClick={() => handleRSVP("confirmado")}
                disabled={submitting}
                className={`flex-1 ${myAttendance?.status === "confirmado" ? "bg-green-600 hover:bg-green-700" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
              >
                <CheckCircle2 className="w-5 h-5 mr-1" /> Comparecerei
              </Button>
              <Button
                onClick={() => handleRSVP("recusado")}
                disabled={submitting}
                variant={myAttendance?.status === "recusado" ? "destructive" : "outline"}
                className="flex-1"
              >
                <XCircle className="w-5 h-5 mr-1" /> Não irei
              </Button>
            </div>
            {myAttendance && (
              <p className="text-xs text-center text-slate-500 mt-2">
                {myAttendance.status === "confirmado" ? "Você confirmou presença ✓" : "Você recusou o convite ✗"}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid sm:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Check className="w-5 h-5 text-green-600" /> Confirmados ({confirmed.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {confirmed.length === 0 ? (
                <p className="text-sm text-slate-400">Ninguém confirmou ainda.</p>
              ) : (
                <div className="space-y-1.5">
                  {confirmed.map((a) => (
                    <div key={a.id} className="flex items-center gap-2 text-sm">
                      <div className="w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                        {a.user_name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                      </div>
                      {a.user_name}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <X className="w-5 h-5 text-red-500" /> Recusaram ({declined.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {declined.length === 0 ? (
                <p className="text-sm text-slate-400">Ninguém recusou.</p>
              ) : (
                <div className="space-y-1.5">
                  {declined.map((a) => (
                    <div key={a.id} className="flex items-center gap-2 text-sm text-slate-500">
                      <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold">
                        {a.user_name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                      </div>
                      {a.user_name}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
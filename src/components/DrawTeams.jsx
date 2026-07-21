import React, { useState } from "react";
import { drawBalancedTeams, getPositionLabel } from "@/lib/teamUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shuffle, Trophy } from "lucide-react";

export default function DrawTeams({ members, ratings }) {
  const [numTeams, setNumTeams] = useState(2);
  const [result, setResult] = useState(null);

  function handleDraw() {
    const n = Math.min(numTeams, members.length);
    const teams = drawBalancedTeams(members, ratings, n);
    setResult(teams);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shuffle className="w-5 h-5 text-green-600" /> Sortear Times
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-slate-500">
          O sorteio usa a média das avaliações para distribuir os jogadores de forma equilibrada (esquema snake draft).
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-slate-700">Número de times:</span>
          <div className="flex gap-1">
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => { setNumTeams(n); setResult(null); }}
                disabled={n > members.length}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition disabled:opacity-30 disabled:cursor-not-allowed ${
                  numTeams === n ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <Button onClick={handleDraw} className="bg-green-600 hover:bg-green-700 ml-auto">
            <Shuffle className="w-4 h-4 mr-1" /> Sortear
          </Button>
        </div>

        {result && (
          <div className="space-y-3 pt-2">
            {result.map((team) => (
              <div key={team.name} className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between bg-green-50 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-green-600" />
                    <span className="font-bold text-slate-900">{team.name}</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    Média: {team.avgScore.toFixed(1)}
                  </Badge>
                </div>
                <div className="p-3 space-y-1">
                  {team.players.map((p, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1">
                      <span className="text-slate-700">{p.member.user_name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-normal">{getPositionLabel(p.member.position)}</Badge>
                        <span className="text-slate-400 font-medium">{p.score.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
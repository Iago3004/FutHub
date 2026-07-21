import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { UserPlus, LogIn } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    base44.auth.isAuthenticated().then((authed) => {
      if (authed) navigate("/dashboard");
      else setChecking(false);
    });
  }, []);

  if (checking) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-900">
        <div className="w-8 h-8 border-4 border-green-800 border-t-green-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-green-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm text-4xl mb-4">
            ⚽
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Sorteio de Times</h1>
          <p className="text-green-200 text-sm sm:text-base max-w-md mx-auto">
            Cadastre-se, entre em um time, avalie os jogadores e sorteie times equilibrados.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link to="/register" className="group">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all hover:scale-[1.02] cursor-pointer h-full">
              <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center mb-4">
                <UserPlus className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Cadastrar</h2>
              <p className="text-green-200 text-sm">Crie sua conta e comece a jogar.</p>
            </div>
          </Link>
          <Link to="/login" className="group">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all hover:scale-[1.02] cursor-pointer h-full">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-4">
                <LogIn className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-1">Entrar</h2>
              <p className="text-green-200 text-sm">Já tem conta? Acesse o app.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { POSITIONS } from "@/lib/teamUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Camera, Loader2 } from "lucide-react";

export default function CompleteProfile({ user, onDone }) {
  const { toast } = useToast();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [cpf, setCpf] = useState("");
  const [altura, setAltura] = useState("");
  const [peso, setPeso] = useState("");
  const [position, setPosition] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setAvatarUrl(file_url);
    } catch {
      toast({ title: "Erro ao enviar foto", variant: "destructive" });
    }
    setUploading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!fullName.trim() || !cpf.trim() || !altura || !peso || !position) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const profile = await base44.entities.PlayerProfile.create({
        full_name: fullName.trim(),
        cpf: cpf.trim(),
        altura: Number(altura),
        peso: Number(peso),
        position,
        avatar_url: avatarUrl || undefined,
      });
      toast({ title: "Perfil criado com sucesso!" });
      onDone(profile);
    } catch {
      toast({ title: "Erro ao salvar perfil", variant: "destructive" });
    }
    setSaving(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-green-600 text-2xl mb-3">
            ⚽
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Complete seu cadastro</h1>
          <p className="text-slate-500 text-sm mt-1">Precisamos de alguns dados antes de continuar.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-4 border-white shadow" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-2xl font-bold text-green-700">
                  {(fullName[0] || "U").toUpperCase()}
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-green-600 text-white flex items-center justify-center cursor-pointer hover:bg-green-700 transition">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fullName">Nome completo</Label>
            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Seu nome" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cpf">CPF</Label>
            <Input id="cpf" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="altura">Altura (cm)</Label>
              <Input id="altura" type="number" value={altura} onChange={(e) => setAltura(e.target.value)} placeholder="175" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="peso">Peso (kg)</Label>
              <Input id="peso" type="number" value={peso} onChange={(e) => setPeso(e.target.value)} placeholder="75" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Posição</Label>
            <Select value={position} onValueChange={setPosition}>
              <SelectTrigger><SelectValue placeholder="Escolha sua posição" /></SelectTrigger>
              <SelectContent>
                {POSITIONS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" disabled={saving} className="w-full bg-green-600 hover:bg-green-700">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar e continuar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
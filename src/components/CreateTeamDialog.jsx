import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export default function CreateTeamDialog({ open, onOpenChange, profile, user }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "Digite o nome do time", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const team = await base44.entities.Team.create({ name: name.trim() });
      await base44.entities.TeamMember.create({
        team_id: team.id,
        team_name: team.name,
        user_id: user.id,
        user_name: profile.full_name,
        email: user.email,
        position: profile.position,
        is_creator: true,
      });
      toast({ title: "Time criado!" });
      onOpenChange(false);
      navigate("/time");
    } catch {
      toast({ title: "Erro ao criar time", variant: "destructive" });
    }
    setSaving(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Criar novo time</DialogTitle>
          <DialogDescription>Dê um nome ao seu time. Outros jogadores poderão entrar depois.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreate}>
          <div className="space-y-1.5 py-2">
            <Label htmlFor="teamName">Nome do time</Label>
            <Input id="teamName" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Time da Rua" autoFocus />
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving} className="bg-green-600 hover:bg-green-700">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Criar time"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
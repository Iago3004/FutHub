import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Copy, Check } from "lucide-react";

export default function InviteLinkDialog({ open, onOpenChange, team }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/dashboard?team=${team?.id || ""}`;

  function handleCopy() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast({ title: "Link copiado!" });
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convidar Jogadores</DialogTitle>
          <DialogDescription>Compartilhe este link com seus amigos. Ao abrirem, eles poderão entrar no time.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="flex gap-2">
            <Input value={link} readOnly />
            <Button onClick={handleCopy} className="bg-green-600 hover:bg-green-700">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-slate-500">
            O jogador precisa se cadastrar e completar o perfil antes de entrar no time.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
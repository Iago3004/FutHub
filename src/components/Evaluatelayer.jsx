import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ATTRIBUTES } from "@/lib/teamUtils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function EvaluatePlayer({ open, onOpenChange, teammate, currentUserId, currentUserName, teamId, existingRating, onSaved }) {
  const { toast } = useToast();
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      const init = {};
      ATTRIBUTES.forEach((attr) => {
        init[attr.key] = existingRating?.[attr.key] ?? 5;
      });
      setValues(init);
    }
  }, [open, existingRating]);

  function setAttr(key, val) {
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        team_id: teamId,
        rated_user_id: teammate.user_id,
        rated_user_name: teammate.user_name,
        rated_by_id: currentUserId,
        rated_by_name: currentUserName,
        ...values,
      };
      if (existingRating) {
        await base44.entities.Rating.update(existingRating.id, values);
      } else {
        await base44.entities.Rating.create(payload);
      }
      toast({ title: "Avaliação salva!" });
      onSaved();
      onOpenChange(false);
    } catch {
      toast({ title: "Erro ao salvar avaliação", variant: "destructive" });
    }
    setSaving(false);
  }

  if (!teammate) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Avaliar {teammate.user_name}</DialogTitle>
          <DialogDescription>Atribua uma nota de 1 a 10 para cada atributo.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2 max-h-[50vh] overflow-y-auto">
          {ATTRIBUTES.map((attr) => (
            <div key={attr.key}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-slate-700">{attr.label}</span>
                <span className="text-sm font-bold text-green-600">{values[attr.key] ?? 5}</span>
              </div>
              <div className="flex gap-1 flex-wrap">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAttr(attr.key, n)}
                    className={cn(
                      "w-7 h-7 rounded-md text-xs font-medium transition",
                      values[attr.key] === n
                        ? "bg-green-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar avaliação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
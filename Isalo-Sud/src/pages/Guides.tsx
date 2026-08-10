import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/api/client";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

type Guide = {
  id: string;
  name: string;
  specialty: string;
  languages: string | null;
  phone: string | null;
  bio: string | null;
  created_at: string;
};

const Guides = () => {
  const { t } = useLang();
  const [items, setItems] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", specialty: "", languages: "", phone: "", bio: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const data = await api.get<Guide[]>("/guides");
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim().slice(0, 80);
    const specialty = form.specialty.trim().slice(0, 80);
    if (!name || !specialty) {
      toast({ title: t.guides.error_required, variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await api.post("/guides", {
        name,
        specialty,
        languages: form.languages.trim().slice(0, 80) || null,
        phone: form.phone.trim().slice(0, 30) || null,
        bio: form.bio.trim().slice(0, 600) || null,
      });
      setForm({ name: "", specialty: "", languages: "", phone: "", bio: "" });
      toast({
        title: t.guides.toast_success,
        description: t.guides.toast_desc,
      });
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const initials = (n: string) =>
    n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <section className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">{t.guides.tag}</p>
        <h1 className="font-display text-4xl md:text-6xl leading-tight text-balance mb-4">
          {t.guides.title.split("'")[0]}'<em className="italic font-light">{t.guides.title.split("'")[1]}</em>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">{t.guides.subtitle}</p>

        <form
          onSubmit={onSubmit}
          className="mt-12 grid gap-4 md:grid-cols-2 bg-sand/30 p-6 md:p-8 border border-border"
        >
          <Input placeholder={t.guides.name} value={form.name} onChange={update("name")} maxLength={80} className="rounded-none" />
          <Input placeholder={t.guides.specialty} value={form.specialty} onChange={update("specialty")} maxLength={80} className="rounded-none" />
          <Input placeholder={t.guides.languages} value={form.languages} onChange={update("languages")} maxLength={80} className="rounded-none" />
          <Input placeholder={t.guides.phone} value={form.phone} onChange={update("phone")} maxLength={30} className="rounded-none" />
          <Textarea placeholder={t.guides.bio} value={form.bio} onChange={update("bio")} maxLength={600} rows={4} className="rounded-none md:col-span-2" />
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" disabled={busy} className="rounded-none">
              {busy ? t.guides.submitting : t.guides.submit}
            </Button>
          </div>
        </form>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              {[1, 2, 3].map((i) => (
                <article key={i} className="border border-border bg-background p-6 flex flex-col animate-pulse">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-muted/50 shrink-0"></div>
                    <div className="w-full">
                      <div className="h-5 bg-muted/50 rounded-sm w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted/50 rounded-sm w-1/2"></div>
                    </div>
                  </div>
                  <div className="h-4 bg-muted/50 rounded-sm w-full mb-2"></div>
                  <div className="h-4 bg-muted/50 rounded-sm w-5/6 mb-4"></div>
                  <div className="space-y-2 mt-auto">
                    <div className="h-3 bg-muted/50 rounded-sm w-full"></div>
                    <div className="h-3 bg-muted/50 rounded-sm w-4/5"></div>
                  </div>
                </article>
              ))}
            </>
          ) : items.length === 0 ? (
            <p className="text-muted-foreground italic sm:col-span-2 lg:col-span-3">{t.guides.empty}</p>
          ) : (
            items.map((g) => (
              <article key={g.id} className="border border-border bg-background p-6 flex flex-col">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-primary text-primary-foreground font-display text-xl flex items-center justify-center">
                    {initials(g.name)}
                  </div>
                  <div>
                    <div className="font-display text-xl leading-tight">{g.name}</div>
                    <div className="text-xs uppercase tracking-widest text-primary">{g.specialty}</div>
                  </div>
                </div>
                {g.languages && (
                  <div className="text-sm text-muted-foreground mb-1">
                    <span className="text-foreground font-medium">{t.guides.lang_label}</span> {g.languages}
                  </div>
                )}
                {g.phone && (
                  <div className="text-sm text-muted-foreground mb-3">
                    <span className="text-foreground font-medium">{t.guides.contact_label}</span> {g.phone}
                  </div>
                )}
                {g.bio && <p className="text-sm text-muted-foreground leading-relaxed mt-2">{g.bio}</p>}
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default Guides;

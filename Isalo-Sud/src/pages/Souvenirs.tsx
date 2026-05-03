import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/api/client";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { StarRating } from "@/components/StarRating";

type Souvenir = {
  id: string;
  name: string;
  origin: string | null;
  message: string;
  rating: number | null;
  photo_url: string | null;
  created_at: string;
};

const Souvenirs = () => {
  const { t } = useLang();
  const [items, setItems] = useState<Souvenir[]>([]);
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const data = await api.get<Souvenir[]>("/souvenirs");
      setItems(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 80);
    const m = message.trim().slice(0, 800);
    if (!n || !m) {
      toast({ title: t.souvenirs.error_required, variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("name", n);
      if (origin.trim()) formData.append("origin", origin.trim().slice(0, 80));
      formData.append("message", m);
      if (rating) formData.append("rating", rating.toString());
      if (file) formData.append("photo", file);

      await api.post("/souvenirs", formData);
      setName(""); setOrigin(""); setMessage(""); setRating(0); setFile(null);
      (document.getElementById("photo-input") as HTMLInputElement | null)?.value &&
        ((document.getElementById("photo-input") as HTMLInputElement).value = "");
      toast({
        title: t.souvenirs.toast_success,
        description: t.souvenirs.toast_desc,
      });
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">{t.souvenirs.tag}</p>
        <h1 className="font-display text-4xl md:text-6xl leading-tight text-balance mb-4">
          {t.souvenirs.title.split("&")[0]}& <em className="italic font-light">{t.souvenirs.title.split("& ")[1]}</em>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          {t.souvenirs.subtitle}
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-12 grid gap-4 md:grid-cols-2 bg-sand/30 p-6 md:p-8 border border-border"
        >
          <Input
            placeholder={t.souvenirs.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="rounded-none"
          />
          <Input
            placeholder={t.souvenirs.origin}
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            maxLength={80}
            className="rounded-none"
          />
          <Textarea
            placeholder={t.souvenirs.message}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={800}
            rows={5}
            className="rounded-none md:col-span-2"
          />
          <div className="md:col-span-2 flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{t.souvenirs.rating}</span>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <label className="text-sm text-muted-foreground flex items-center gap-2 cursor-pointer">
              <span>{t.souvenirs.photo}</span>
              <input
                id="photo-input"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="text-sm"
              />
            </label>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit" disabled={busy} className="rounded-none">
              {busy ? t.souvenirs.submitting : t.souvenirs.submit}
            </Button>
          </div>
        </form>

        <div className="mt-16 grid md:grid-cols-2 gap-6">
          {items.length === 0 && (
            <p className="text-muted-foreground italic md:col-span-2">
              {t.souvenirs.empty}
            </p>
          )}
          {items.map((s) => (
            <article key={s.id} className="border border-border bg-background overflow-hidden">
              {s.photo_url && (
                <img
                  src={s.photo_url}
                  alt={`Souvenir de ${s.name}`}
                  className="w-full aspect-[4/3] object-cover"
                  loading="lazy"
                />
              )}
              <div className="p-6">
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <div>
                    <div className="font-display text-xl">{s.name}</div>
                    {s.origin && (
                      <div className="text-xs uppercase tracking-widest text-muted-foreground">
                        {s.origin}
                      </div>
                    )}
                  </div>
                  <time className="text-xs text-muted-foreground shrink-0">
                    {new Date(s.created_at).toLocaleDateString("fr-FR")}
                  </time>
                </div>
                {s.rating && (
                  <div className="mb-3">
                    <StarRating value={s.rating} readOnly size={16} />
                  </div>
                )}
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {s.message}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Souvenirs;

import { useEffect, useState, useRef, type FormEvent } from "react";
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
  has_tipped: boolean;
  created_at: string;
};

type TipPhones = {
  tip_phone_telma: string;
  tip_phone_airtel: string;
};

const SouvenirImage = ({ src, alt }: { src: string, alt: string }) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <div className="relative w-full aspect-[4/3]">
      {!loaded && <div className="absolute inset-0 bg-muted/20 animate-pulse"></div>}
      <img
        ref={imgRef}
        src={src}
        onLoad={() => setLoaded(true)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
};

const Souvenirs = () => {
  const { t } = useLang();
  const [items, setItems] = useState<Souvenir[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  // Tip state
  const [hasTipped, setHasTipped] = useState(false);
  const [tipPhone, setTipPhone] = useState("");
  const [tipScreenshot, setTipScreenshot] = useState<File | null>(null);
  const [tipPhones, setTipPhones] = useState<TipPhones>({ tip_phone_telma: "", tip_phone_airtel: "" });

  const load = async () => {
    try {
      const data = await api.get<Souvenir[]>("/souvenirs");
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTipPhones = async () => {
    try {
      const data = await api.get<TipPhones>("/settings/tip-phones");
      setTipPhones(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    loadTipPhones();
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim().slice(0, 80);
    const m = message.trim().slice(0, 800);
    if (!n || !m) {
      toast({ title: t.souvenirs.error_required, variant: "destructive" });
      return;
    }
    if (hasTipped && !tipScreenshot) {
      toast({ title: "Veuillez ajouter la capture d'écran de votre transfert.", variant: "destructive" });
      return;
    }
    if (hasTipped && !tipPhone) {
      toast({ title: "Veuillez entrer votre numéro de téléphone.", variant: "destructive" });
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
      formData.append("has_tipped", hasTipped ? "true" : "false");
      if (hasTipped) {
        formData.append("tip_phone", tipPhone);
        if (tipScreenshot) formData.append("tip_screenshot", tipScreenshot);
      }

      await api.post("/souvenirs", formData);
      setName(""); setOrigin(""); setMessage(""); setRating(0); setFile(null);
      setHasTipped(false); setTipPhone(""); setTipScreenshot(null);
      // Reset file inputs
      const photoInput = document.getElementById("photo-input") as HTMLInputElement | null;
      if (photoInput) photoInput.value = "";
      const screenshotInput = document.getElementById("tip-screenshot-input") as HTMLInputElement | null;
      if (screenshotInput) screenshotInput.value = "";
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

          {/* ── Pourboire section ── */}
          <div className="md:col-span-2 border-t border-border pt-6 mt-2">
            <label className="flex items-center gap-3 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={hasTipped}
                onChange={(e) => setHasTipped(e.target.checked)}
                className="w-5 h-5 accent-ochre"
              />
              <span className="text-sm font-medium group-hover:text-ochre transition">
                J'ai envoyé un pourboire par Mobile Money
              </span>
            </label>

            {hasTipped && (
              <div className="mt-4 p-4 md:p-6 border border-ochre/30 bg-ochre/5 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
                {/* Numéros de réception */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Envoyez votre pourboire vers :</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 border border-border bg-background">
                      <span className="text-xs uppercase tracking-widest text-primary font-bold">Telma (MVola)</span>
                      <span className="font-mono text-lg font-bold ml-auto">{tipPhones.tip_phone_telma || "..."}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 border border-border bg-background">
                      <span className="text-xs uppercase tracking-widest text-primary font-bold">Airtel Money</span>
                      <span className="font-mono text-lg font-bold ml-auto">{tipPhones.tip_phone_airtel || "..."}</span>
                    </div>
                  </div>
                </div>

                {/* Champs de vérification */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-muted-foreground mb-1">Votre numéro de téléphone</label>
                    <Input
                      type="tel"
                      placeholder="Ex: 0340000000"
                      value={tipPhone}
                      onChange={(e) => setTipPhone(e.target.value)}
                      className="rounded-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-1">Capture d'écran du transfert</label>
                    <input
                      id="tip-screenshot-input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setTipScreenshot(e.target.files?.[0] ?? null)}
                      className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-ochre/20 file:text-ochre hover:file:bg-ochre/30"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="md:col-span-2 flex justify-end mt-4">
            <Button type="submit" disabled={busy} className="rounded-none min-w-[150px]">
              {busy ? (
                <div className="flex items-center gap-2">
                  <div className="spinner-isalo-sm" />
                  <span>{t.souvenirs.submitting}</span>
                </div>
              ) : (
                t.souvenirs.submit
              )}
            </Button>
          </div>
        </form>

        <div className="mt-16 grid md:grid-cols-2 gap-6">
          {loading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <article key={i} className="border border-border bg-background overflow-hidden animate-pulse">
                  <div className="w-full aspect-[4/3] bg-muted/50"></div>
                  <div className="p-6">
                    <div className="flex items-baseline justify-between gap-4 mb-3">
                      <div className="w-1/2">
                        <div className="h-6 bg-muted/50 rounded-sm w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted/50 rounded-sm w-1/2"></div>
                      </div>
                      <div className="h-3 bg-muted/50 rounded-sm w-16 shrink-0"></div>
                    </div>
                    <div className="mb-3 h-4 bg-muted/50 rounded-sm w-24"></div>
                    <div className="space-y-2 mb-4">
                      <div className="h-4 bg-muted/50 rounded-sm w-full"></div>
                      <div className="h-4 bg-muted/50 rounded-sm w-5/6"></div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="h-4 bg-muted/50 rounded-sm w-3/4"></div>
                    </div>
                  </div>
                </article>
              ))}
            </>
          ) : items.length === 0 ? (
            <p className="text-muted-foreground italic md:col-span-2">
              {t.souvenirs.empty}
            </p>
          ) : (
            items.map((s) => (
              <article key={s.id} className="border border-border bg-background overflow-hidden">
                {s.photo_url && (
                    <SouvenirImage src={s.photo_url} alt={`Souvenir de ${s.name}`} />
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
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line mb-4">
                    {s.message}
                  </p>
                  <div className={`text-sm mt-4 pt-4 border-t border-border ${s.has_tipped ? 'text-green-600 dark:text-green-400 font-medium' : 'text-muted-foreground italic'}`}>
                    {s.has_tipped
                      ? `${s.name}, Merci pour votre visite et Merci beaucoup pour le pourboire !`
                      : `${s.name}, Merci pour votre visite !`}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default Souvenirs;

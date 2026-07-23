import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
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
  tip_phone: string | null;
  tip_screenshot_url: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type Guide = {
  id: string;
  name: string;
  specialty: string;
  languages: string | null;
  phone: string | null;
  bio: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type Ebook = {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_size: number | null;
  cover_url: string | null;
  created_at: string;
};

const AdminDashboard = () => {
  const { user, isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [tab, setTab] = useState<"souvenirs" | "guides" | "ebooks" | "images" | "settings">("souvenirs");

  // Ebook upload form state
  const [ebookTitle, setEbookTitle] = useState("");
  const [ebookDesc, setEbookDesc] = useState("");
  const [ebookFile, setEbookFile] = useState<File | null>(null);
  const [ebookCover, setEbookCover] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Settings state
  const [tipPhoneTelma, setTipPhoneTelma] = useState("");
  const [tipPhoneAirtel, setTipPhoneAirtel] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate("/admin");
  }, [loading, user, isAdmin, navigate]);

  const load = async () => {
    try {
      const [s, g, e] = await Promise.all([
        api.get<Souvenir[]>("/souvenirs/all"),
        api.get<Guide[]>("/guides/all"),
        api.get<Ebook[]>("/ebooks"),
      ]);
      setSouvenirs(s);
      setGuides(g);
      setEbooks(e);
      // Load settings
      try {
        const phones = await api.get<Record<string, string>>("/settings/tip-phones");
        setTipPhoneTelma(phones.tip_phone_telma || "");
        setTipPhoneAirtel(phones.tip_phone_airtel || "");
      } catch { /* ignore */ }
    } catch (err: any) {
      toast({ title: "Erreur", description: "Impossible de charger les données", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  const uploadEbook = async () => {
    if (!ebookTitle || !ebookFile) {
      toast({ title: "Titre et fichier PDF requis", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", ebookTitle);
      if (ebookDesc) formData.append("description", ebookDesc);
      formData.append("file", ebookFile);
      if (ebookCover) formData.append("cover", ebookCover);

      await api.post("/ebooks", formData);

      toast({ title: "E-book publié" });
      setEbookTitle("");
      setEbookDesc("");
      setEbookFile(null);
      setEbookCover(null);
      load();
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const deleteEbook = async (id: string) => {
    try {
      await api.delete(`/ebooks/${id}`);
      toast({ title: "E-book supprimé" });
      load();
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    }
  };


  const updateStatus = async (
    table: "souvenirs" | "guides",
    id: string,
    status: "approved" | "rejected"
  ) => {
    try {
      await api.patch(`/${table}/${id}/status`, { status });
      toast({ title: status === "approved" ? "Approuvé" : "Refusé" });
      load();
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    }
  };

  const remove = async (table: "souvenirs" | "guides", id: string) => {
    try {
      await api.delete(`/${table}/${id}`);
      toast({ title: "Supprimé" });
      load();
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.put("/settings/tip-phones", {
        tip_phone_telma: tipPhoneTelma,
        tip_phone_airtel: tipPhoneAirtel,
      });
      toast({ title: "Numéros mis à jour" });
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading || !isAdmin) {
    return (
      <div className="py-32 flex justify-center text-muted-foreground">
        <div className="spinner-isalo" />
      </div>
    );
  }

  const StatusBadge = ({ s }: { s: string }) => (
    <span
      className={`text-[10px] uppercase tracking-widest px-2 py-1 ${
        s === "pending"
          ? "bg-ochre/20 text-ochre"
          : s === "approved"
          ? "bg-primary/20 text-primary"
          : "bg-destructive/20 text-destructive"
      }`}
    >
      {s === "pending" ? "En attente" : s === "approved" ? "Publié" : "Refusé"}
    </span>
  );

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-2">Modération</p>
            <h1 className="font-display text-3xl md:text-4xl">Tableau de bord admin</h1>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            Se déconnecter
          </Button>
        </div>

        <div className="flex gap-2 border-b border-border mb-8 flex-wrap">
          {(["souvenirs", "guides", "ebooks", "images", "settings"] as const).map((t) => {
            let labelSuffix = "";
            let count = 0;
            if (t === "souvenirs") {
              count = souvenirs.filter((x) => x.status === "pending").length;
              labelSuffix = "en attente";
            } else if (t === "guides") {
              count = guides.filter((x) => x.status === "pending").length;
              labelSuffix = "en attente";
            } else if (t === "ebooks") {
              count = ebooks.length;
              labelSuffix = "publiés";
            }
            
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm uppercase tracking-widest border-b-2 -mb-px transition ${
                  tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"
                }`}
              >
                {t === "settings" ? "Paramètres" : t} {t !== "images" && t !== "settings" && `(${count} ${labelSuffix})`}
              </button>
            );
          })}
        </div>

        {tab === "souvenirs" && (
          <div className="grid md:grid-cols-2 gap-6">
            {souvenirs.length === 0 && <p className="text-muted-foreground">Aucun souvenir.</p>}
            {souvenirs.map((s) => (
              <article key={s.id} className="border border-border p-6 bg-background space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg">{s.name}</div>
                    {s.origin && (
                      <div className="text-xs uppercase tracking-widest text-muted-foreground">
                        {s.origin}
                      </div>
                    )}
                  </div>
                  <StatusBadge s={s.status} />
                </div>
                {s.rating && <StarRating value={s.rating} readOnly size={16} />}
                {s.photo_url && (
                  <img src={s.photo_url} alt="" loading="lazy" decoding="async" className="w-full max-h-64 object-cover" />
                )}
                <p className="text-sm text-muted-foreground whitespace-pre-line">{s.message}</p>
                {/* Tip info */}
                {s.has_tipped && (
                  <div className="border border-green-500/30 bg-green-500/5 p-4 space-y-2">
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">💰 Pourboire signalé</p>
                    {s.tip_phone && (
                      <p className="text-sm text-muted-foreground">Téléphone : <span className="font-mono font-bold">{s.tip_phone}</span></p>
                    )}
                    {s.tip_screenshot_url && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Capture d'écran :</p>
                        <a href={s.tip_screenshot_url} target="_blank" rel="noopener noreferrer">
                          <img src={s.tip_screenshot_url} alt="Capture pourboire" loading="lazy" decoding="async" className="max-h-48 border border-border object-contain cursor-pointer hover:opacity-80 transition" />
                        </a>
                      </div>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  {s.status !== "approved" && (
                    <Button size="sm" onClick={() => updateStatus("souvenirs", s.id, "approved")}>
                      Approuver
                    </Button>
                  )}
                  {s.status !== "rejected" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus("souvenirs", s.id, "rejected")}
                    >
                      Refuser
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => remove("souvenirs", s.id)}
                  >
                    Supprimer
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "guides" && (
          <div className="grid md:grid-cols-2 gap-6">
            {guides.length === 0 && <p className="text-muted-foreground">Aucun guide.</p>}
            {guides.map((g) => (
              <article key={g.id} className="border border-border p-6 bg-background space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg">{g.name}</div>
                    <div className="text-xs uppercase tracking-widest text-primary">
                      {g.specialty}
                    </div>
                  </div>
                  <StatusBadge s={g.status} />
                </div>
                {g.languages && (
                  <div className="text-sm text-muted-foreground">Langues : {g.languages}</div>
                )}
                {g.phone && <div className="text-sm text-muted-foreground">Contact : {g.phone}</div>}
                {g.bio && <p className="text-sm text-muted-foreground">{g.bio}</p>}
                <div className="flex flex-wrap gap-2 pt-2">
                  {g.status !== "approved" && (
                    <Button size="sm" onClick={() => updateStatus("guides", g.id, "approved")}>
                      Approuver
                    </Button>
                  )}
                  {g.status !== "rejected" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus("guides", g.id, "rejected")}
                    >
                      Refuser
                    </Button>
                  )}
                  <Button size="sm" variant="destructive" onClick={() => remove("guides", g.id)}>
                    Supprimer
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "ebooks" && (
          <div className="space-y-10">
            <div className="border border-border p-6 bg-background space-y-4">
              <h2 className="font-display text-xl">Ajouter un e-book</h2>
              <input
                type="text"
                placeholder="Titre"
                value={ebookTitle}
                onChange={(e) => setEbookTitle(e.target.value)}
                className="w-full bg-background border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <textarea
                placeholder="Description (optionnel)"
                value={ebookDesc}
                onChange={(e) => setEbookDesc(e.target.value)}
                rows={3}
                className="w-full bg-background border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm space-y-2">
                  <span className="block text-xs uppercase tracking-widest text-muted-foreground">
                    Fichier PDF *
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setEbookFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm"
                  />
                </label>
                <label className="text-sm space-y-2">
                  <span className="block text-xs uppercase tracking-widest text-muted-foreground">
                    Couverture (image, optionnel)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEbookCover(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm"
                  />
                </label>
              </div>
              <Button onClick={uploadEbook} disabled={uploading} className="rounded-none">
                {uploading ? (
                  <div className="flex items-center gap-2">
                    <div className="spinner-isalo-sm" />
                    <span>Téléversement…</span>
                  </div>
                ) : (
                  "Publier l'e-book"
                )}
              </Button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ebooks.length === 0 && (
                <p className="text-muted-foreground col-span-full">Aucun e-book.</p>
              )}
              {ebooks.map((e) => (
                <article key={e.id} className="border border-border bg-background flex flex-col">
                  {e.cover_url && (
                    <img src={e.cover_url} alt={e.title} loading="lazy" decoding="async" className="aspect-[3/4] object-cover" />
                  )}
                  <div className="p-4 space-y-2 flex-1 flex flex-col">
                    <h3 className="font-display text-lg">{e.title}</h3>
                    {e.description && (
                      <p className="text-sm text-muted-foreground flex-1">{e.description}</p>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button asChild size="sm" variant="outline">
                        <a href={e.file_url} target="_blank" rel="noopener noreferrer">
                          Voir
                        </a>
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteEbook(e.id)}>
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {tab === "images" && (
          <div className="space-y-6 max-w-xl pb-12">
            <h2 className="font-display text-xl mb-4">Gestion des Images</h2>
            <p className="text-sm text-muted-foreground mb-8">
              Remplacez les images statiques du site. L'ancienne image sera écrasée.
            </p>

            <div className="space-y-4">
              <h3 className="font-bold text-lg border-b pb-2">Structure (Général)</h3>
              <ImageUploadField label="Image d'accueil (Hero)" imageKey="hero" />
            </div>

            <div className="space-y-4 pt-6">
              <h3 className="font-bold text-lg border-b pb-2">Page Message</h3>
              <ImageUploadField label="Photo de la PDG" imageKey="pdg" />
              <ImageUploadField label="Signature de la PDG" imageKey="signature" />
            </div>

            <div className="space-y-4 pt-6">
              <h3 className="font-bold text-lg border-b pb-2">Circuits</h3>
              <ImageUploadField label="Circuit Ampandramitsivalana" imageKey="ampandramitsivalana" />
              <ImageUploadField label="Circuit Ampasikira" imageKey="ampasikira" />
              <ImageUploadField label="Circuit Ampasimamitaka" imageKey="ampasimamitaka" />
              <ImageUploadField label="Circuit Idaoty" imageKey="idaoty" />
              <ImageUploadField label="Circuit Mangatokana" imageKey="mangatokana" />
              <ImageUploadField label="Circuit Manombobe" imageKey="manombobe" />
              <ImageUploadField label="Circuit Mavoila" imageKey="mavoila" />
              <ImageUploadField label="Circuit Sakavatoy" imageKey="sakavatoy" />
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div className="space-y-6 max-w-xl pb-12">
            <h2 className="font-display text-xl mb-4">Paramètres</h2>
            <div className="border border-border p-6 bg-background space-y-6">
              <h3 className="font-bold text-lg">Numéros de réception des pourboires</h3>
              <p className="text-sm text-muted-foreground">
                Les visiteurs verront ces numéros lorsqu'ils voudront envoyer un pourboire par Mobile Money.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Telma (MVola)</label>
                  <Input
                    type="tel"
                    value={tipPhoneTelma}
                    onChange={(e) => setTipPhoneTelma(e.target.value)}
                    placeholder="Ex: 0386357173"
                    className="rounded-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-1">Airtel Money</label>
                  <Input
                    type="tel"
                    value={tipPhoneAirtel}
                    onChange={(e) => setTipPhoneAirtel(e.target.value)}
                    placeholder="Ex: 0333251988"
                    className="rounded-none"
                  />
                </div>
                <Button onClick={saveSettings} disabled={savingSettings} className="rounded-none min-w-[150px]">
                  {savingSettings ? (
                    <div className="flex items-center gap-2">
                      <div className="spinner-isalo-sm" />
                      <span>Enregistrement...</span>
                    </div>
                  ) : (
                    "Enregistrer les numéros"
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const ImageUploadField = ({ label, imageKey }: { label: string; imageKey: string }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      await api.post(`/admin/upload-image/${imageKey}`, formData);
      toast({ title: "Image mise à jour", description: "Le site affichera la nouvelle image." });
      setFile(null);
      // Optional: force reload to see the image or clear cache
      setTimeout(() => window.location.reload(), 1500);
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border border-border p-6 bg-background space-y-4">
      <h3 className="font-display text-lg">{label}</h3>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
      />
      <Button onClick={handleUpload} disabled={!file || uploading} size="sm" className="min-w-[150px]">
        {uploading ? (
          <div className="flex items-center gap-2">
            <div className="spinner-isalo-sm" />
            <span>Envoi...</span>
          </div>
        ) : (
          "Remplacer l'image"
        )}
      </Button>
    </div>
  );
};

export default AdminDashboard;

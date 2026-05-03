import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/api/client";
import { Button } from "@/components/ui/button";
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
  const [tab, setTab] = useState<"souvenirs" | "guides" | "ebooks">("souvenirs");

  // Ebook upload form state
  const [ebookTitle, setEbookTitle] = useState("");
  const [ebookDesc, setEbookDesc] = useState("");
  const [ebookFile, setEbookFile] = useState<File | null>(null);
  const [ebookCover, setEbookCover] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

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

  if (loading || !isAdmin) {
    return <div className="py-32 text-center text-muted-foreground">Chargement…</div>;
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
          {(["souvenirs", "guides", "ebooks"] as const).map((t) => {
            const list = t === "souvenirs" ? souvenirs : t === "guides" ? guides : ebooks;
            const count =
              t === "ebooks"
                ? list.length
                : (list as { status: string }[]).filter((x) => x.status === "pending").length;
            const labelSuffix = t === "ebooks" ? "publiés" : "en attente";
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm uppercase tracking-widest border-b-2 -mb-px transition ${
                  tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground"
                }`}
              >
                {t} ({count} {labelSuffix})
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
                  <img src={s.photo_url} alt="" className="w-full max-h-64 object-cover" />
                )}
                <p className="text-sm text-muted-foreground whitespace-pre-line">{s.message}</p>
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
                {uploading ? "Téléversement…" : "Publier l'e-book"}
              </Button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ebooks.length === 0 && (
                <p className="text-muted-foreground col-span-full">Aucun e-book.</p>
              )}
              {ebooks.map((e) => (
                <article key={e.id} className="border border-border bg-background flex flex-col">
                  {e.cover_url && (
                    <img src={e.cover_url} alt={e.title} className="aspect-[3/4] object-cover" />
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
      </div>
    </section>
  );
};

export default AdminDashboard;

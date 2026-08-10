import { useEffect, useState, useRef } from "react";
import { api } from "@/api/client";
import { useLang } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";

type Ebook = {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_size: number | null;
  cover_url: string | null;
  created_at: string;
};

const formatSize = (bytes: number | null) => {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb < 1 ? `${(bytes / 1024).toFixed(0)} Ko` : `${mb.toFixed(1)} Mo`;
};

const EbookImage = ({ src, alt }: { src: string, alt: string }) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <>
      {!loaded && <div className="absolute inset-0 bg-muted/20 animate-pulse"></div>}
      <img
        ref={imgRef}
        src={src}
        onLoad={() => setLoaded(true)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
};

const Ebook = () => {
  const { t } = useLang();
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<Ebook[]>("/ebooks")
      .then((data) => {
        setEbooks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">{t.ebook.tag}</p>
          <h1 className="font-display text-4xl md:text-6xl leading-[1.05] mb-6">
            {t.ebook.title}
          </h1>
          <p className="text-lg text-muted-foreground">{t.ebook.subtitle}</p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border bg-card flex flex-col overflow-hidden animate-pulse">
                <div className="aspect-[3/4] bg-muted/50"></div>
                <div className="p-6 flex-1 flex flex-col gap-4">
                  <div className="h-6 bg-muted/50 rounded-sm w-3/4"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted/50 rounded-sm w-full"></div>
                    <div className="h-4 bg-muted/50 rounded-sm w-5/6"></div>
                  </div>
                  <div className="flex items-center justify-between pt-4 mt-auto border-t border-border">
                    <div className="h-3 bg-muted/50 rounded-sm w-12"></div>
                    <div className="h-8 bg-muted/50 rounded-sm w-24"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : ebooks.length === 0 ? (
          <div className="border border-dashed border-border p-12 text-center text-muted-foreground">
            {t.ebook.empty}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {ebooks.map((e) => (
              <article
                key={e.id}
                className="group border border-border bg-card flex flex-col overflow-hidden hover:shadow-[var(--shadow-editorial)] transition-shadow"
              >
                <div className="aspect-[3/4] bg-muted overflow-hidden relative">
                  {e.cover_url ? (
                    <EbookImage src={e.cover_url} alt={e.title} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-ochre/20">
                      <span className="font-display text-4xl text-primary/40">PDF</span>
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-display text-xl mb-2">{e.title}</h3>
                  {e.description && (
                    <p className="text-sm text-muted-foreground mb-4 flex-1">{e.description}</p>
                  )}
                  <div className="flex items-center justify-between pt-4 mt-auto border-t border-border">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">
                      {formatSize(e.file_size)}
                    </span>
                    <Button asChild size="sm" className="rounded-none">
                      <a href={e.file_url} target="_blank" rel="noopener noreferrer" download>
                        {t.ebook.download}
                      </a>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Ebook;

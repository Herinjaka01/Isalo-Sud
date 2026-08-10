import { useState, useRef, useEffect } from "react";
import { circuits, type Circuit } from "@/data/circuits";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useLang } from "@/contexts/LanguageContext";

const CircuitImage = ({ src, fallbackSrc, alt, className }: { src: string, fallbackSrc: string, alt: string, className?: string }) => {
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
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackSrc; setLoaded(true); }}
        onLoad={() => setLoaded(true)}
        alt={alt}
        loading="lazy"
        width={1280}
        height={1280}
        className={`${className} transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
};

const Circuits = () => {
  const { t } = useLang();
  const [selected, setSelected] = useState<Circuit | null>(null);

  return (
    <section className="bg-ink text-primary-foreground py-24 md:py-32 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-16">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-ochre mb-6">{t.circuits.hero_tag}</p>
            <h1 className="font-display text-4xl md:text-6xl leading-tight max-w-2xl text-balance whitespace-pre-line">
              {t.circuits.hero_title.split("\n")[0]}<br />
              <em className="italic font-light">{t.circuits.hero_title.split("\n")[1]}</em>
            </h1>
          </div>
          <p className="max-w-sm text-primary-foreground/70">
            {t.circuits.hero_desc}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {circuits.map((c) => (
            <button
              key={c.n}
              type="button"
              onClick={() => setSelected(c)}
              className="group relative overflow-hidden bg-canyon-deep/40 border border-primary-foreground/10 hover:border-ochre/60 transition-all duration-500 text-left"
            >
              <div className="aspect-[4/5] overflow-hidden relative">
                <CircuitImage
                  src={`/api/images/${c.imageKey}?t=${Date.now()}`}
                  fallbackSrc={c.img}
                  alt={c.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="absolute top-4 left-4 font-display text-xl text-ochre">{c.n}</div>
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-ink via-ink/85 to-transparent">
                <div className="text-[10px] uppercase tracking-[0.25em] text-ochre mb-2">{c.tag}</div>
                <h3 className="font-display text-2xl mb-2">{c.name}</h3>
                <p className="text-sm text-primary-foreground/75 leading-relaxed">{c.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-4xl p-0 border-none bg-canyon-deep text-primary-foreground overflow-hidden max-h-[90vh] overflow-y-auto rounded-none">
          {selected && (
            <div className="grid md:grid-cols-2">
              <div className="relative">
                <img
                  src={`/api/images/${selected.imageKey}?t=${Date.now()}`}
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = selected.img; }}
                  alt={selected.name}
                  className="w-full h-64 md:h-full object-cover"
                />
                {selected.duration && (
                  <div className="absolute bottom-4 right-4 bg-ochre text-ink p-4">
                    <div className="font-display text-2xl leading-none">{selected.duration}</div>
                    <div className="text-[10px] uppercase tracking-widest mt-1">{t.circuits.expedition}</div>
                  </div>
                )}
              </div>
              <div className="p-8 md:p-10">
                <div className="text-[10px] uppercase tracking-[0.3em] text-ochre mb-4">
                  {t.circuits.circuit_n} {selected.n} · {selected.tag}
                </div>
                <h2 className="font-display text-3xl md:text-4xl leading-tight text-balance">
                  {selected.name}
                </h2>
                <p className="mt-5 text-primary-foreground/75 leading-relaxed">
                  {selected.intro ?? selected.desc}
                </p>

                {selected.days && (
                  <div className="mt-8 space-y-5">
                    {selected.days.map((d) => (
                      <div key={d.day} className="flex gap-4 border-l-2 border-ochre pl-5">
                        <div className="font-display text-ochre w-16 shrink-0">{d.day}</div>
                        <p className="text-sm text-primary-foreground/75 leading-relaxed">{d.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Circuits;

import heroImg from "@/assets/hero-isalo.webp";
import { Button } from "@/components/ui/button";
import { useLang } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

const Index = () => {
  const { t, lang } = useLang();
  const [heroLoaded, setHeroLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setHeroLoaded(true);
    }
  }, []);
  return (
    <>
      <div className="relative">
        {!heroLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pt-24 px-6 bg-background animate-pulse h-[calc(100vh-4rem)] min-h-[640px]">
             <div className="max-w-4xl w-full flex flex-col items-center">
               <div className="w-3/4 h-24 md:h-32 lg:h-40 bg-muted/50 mb-8 rounded-sm"></div>
               <div className="w-32 h-4 md:h-6 bg-muted/50 mb-8 rounded-sm"></div>
               <div className="w-2/3 h-20 bg-muted/50 mb-12 rounded-sm"></div>
               <div className="flex gap-4">
                 <div className="w-40 h-14 bg-muted/50"></div>
                 <div className="w-40 h-14 bg-muted/50"></div>
               </div>
             </div>
          </div>
        )}
        <section id="top" className={`relative h-[calc(100vh-4rem)] min-h-[640px] w-full overflow-hidden transition-opacity duration-1000 ${heroLoaded ? 'opacity-100' : 'opacity-0'}`}>
          <img
            ref={imgRef}
            src={`/api/images/hero?t=${Date.now()}`}
            onLoad={() => setHeroLoaded(true)}
            onError={(e) => { 
              e.currentTarget.onerror = null; 
              e.currentTarget.src = heroImg;
              setHeroLoaded(true);
            }}
            alt="Canyons de l'Isalo Sud à Madagascar au coucher du soleil"
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager" 
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-10 flex flex-col justify-center items-center pb-10 pt-24">
          <div className="max-w-4xl text-primary-foreground flex flex-col items-center text-center">
            <h2 className="font-display text-6xl md:text-[7rem] lg:text-[9rem] font-bold tracking-tight mb-2 md:mb-6 drop-shadow-2xl">
              <span className="text-ochre">ISALO</span> <span className="text-[#061a38] dark:text-[#a0c4ff]">{lang === 'en' ? 'SOUTH' : 'SUD'}</span>
            </h2>
            <p className="text-xs md:text-sm uppercase tracking-[0.3em] text-ochre mb-8">{t.index.hero_top}</p>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl leading-[1.05] text-balance whitespace-pre-line">
              {t.index.hero_title.split("\n")[0]}<br />
              <em className="italic font-light">{t.index.hero_title.split("\n")[1]}</em>
            </h1>
            <p className="mt-8 text-lg md:text-xl max-w-2xl text-primary-foreground/90 leading-relaxed">
              {t.index.hero_desc}
            </p>
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="rounded-none h-14 px-10 bg-ochre text-ink hover:bg-ochre/90 text-base">
                <Link to="/circuits">{t.index.cta_explore}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-none h-14 px-10 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground hover:text-ink text-base">
                <Link to="/projet">{t.index.cta_project}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      </div>

      <section className="border-y border-border bg-sand/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            ["1 450", t.index.stats.s1],
            ["8", t.index.stats.s2],
            ["7", t.index.stats.s3],
            ["15+", t.index.stats.s4],
          ].map(([n, l]) => (
            <div key={l}>
              <div className="font-display text-4xl md:text-5xl text-primary">{n}</div>
              <div className="text-sm uppercase tracking-wider text-muted-foreground mt-2">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">{t.index.welcome_tag}</p>
          <h2 className="font-display text-4xl md:text-5xl leading-tight text-balance">
            {t.index.welcome_title.split(",")[0]}, <em className="italic font-light">{t.index.welcome_title.split(",")[1]}</em>
          </h2>
          <p className="mt-8 text-lg text-muted-foreground leading-relaxed">
            {t.index.welcome_desc}
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="rounded-none">
              <Link to="/circuits">{t.index.cta_circuits}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-none">
              <Link to="/contact">{t.index.cta_contact}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
};

export default Index;

import villageImg from "@/assets/andohanilakaka.jpeg";
import { useLang } from "@/contexts/LanguageContext";

const Projet = () => {
  const { t } = useLang();
  return (
    <>
    <section className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">{t.project.hero_tag}</p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight text-balance whitespace-pre-line">
            {t.project.hero_title.split("\n")[0]}<br />
            <em className="italic font-light">{t.project.hero_title.split("\n")[1]}</em><br />
            {t.project.hero_title.split("\n")[2]}
          </h1>
          <div className="mt-8 inline-block">
            <div className="font-display text-lg">{t.project.pdg_title}</div>
            <div className="text-sm text-muted-foreground">{t.project.pdg_date}</div>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-6 text-lg leading-relaxed text-muted-foreground">
          <p>
            {t.project.p1_start}<span className="text-foreground font-medium">{t.project.p1_mid}</span>{t.project.p1_end}
          </p>
          <p>
            {t.project.p2_start}<span className="text-foreground">{t.project.p2_mid}</span>{t.project.p2_end}
          </p>
          <p>
            {t.project.p3}
          </p>
        </div>
      </div>
    </section>

    <section className="py-24 md:py-32 relative overflow-hidden bg-sand/30">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
        <div className="order-2 lg:order-1">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-6">{t.project.info_tag}</p>
          <h2 className="font-display text-4xl md:text-5xl leading-tight text-balance mb-8 whitespace-pre-line">
            {t.project.info_title.split("\n")[0]}<br />
            <em className="italic font-light">{t.project.info_title.split("\n")[1]}</em><br />
            {t.project.info_title.split("\n")[2]}
          </h2>
          <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
            <p>
              {t.project.info_p1_start}<span className="text-foreground font-medium">{t.project.info_p1_mid}</span>{t.project.info_p1_end}
            </p>
            <p>
              {t.project.info_p2_start}<span className="text-foreground font-medium">{t.project.info_p2_mid}</span>{t.project.info_p2_end}
            </p>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <img
            src={villageImg}
            alt="Marché coloré dans la commune d'Ilakakabe"
            loading="lazy"
            width={1280}
            height={1280}
            className="w-full aspect-square object-cover"
          />
        </div>
      </div>
    </section>
  </>
  );
};

export default Projet;

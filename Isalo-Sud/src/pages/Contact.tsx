import { useLang } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";

const Contact = () => {
  const { t } = useLang();
  return (
  <section className="bg-canyon-deep text-primary-foreground py-24 md:py-32 min-h-screen flex flex-col">
    <div className="max-w-5xl mx-auto px-6 lg:px-10 text-center flex-1 w-full">
      <p className="text-xs uppercase tracking-[0.3em] text-ochre mb-6">{t.contact.tag}</p>
      <h1 className="font-display text-5xl md:text-7xl leading-[1.05] text-balance whitespace-pre-line">
        {t.contact.title.split("\n")[0]}<br />
        <em className="italic font-light">{t.contact.title.split("\n")[1]}</em>
      </h1>
      <p className="mt-8 text-lg text-primary-foreground/75 max-w-2xl mx-auto">
        {t.contact.subtitle}
      </p>

      <div className="mt-14 grid sm:grid-cols-2 gap-px bg-primary-foreground/10 border border-primary-foreground/10">
        <a href="tel:+261341277712" className="bg-canyon-deep p-8 hover:bg-canyon transition group">
          <div className="text-xs uppercase tracking-widest text-ochre mb-2">{t.contact.phone1}</div>
          <div className="font-display text-3xl group-hover:translate-x-1 transition">034 12 777 12</div>
        </a>
        <a href="tel:+261341609115" className="bg-canyon-deep p-8 hover:bg-canyon transition group">
          <div className="text-xs uppercase tracking-widest text-ochre mb-2">{t.contact.phone2}</div>
          <div className="font-display text-3xl group-hover:translate-x-1 transition">034 16 091 15</div>
        </a>
        {/* WhatsApp 1 */}
        <a href="https://wa.me/261341277712" target="_blank" rel="noopener noreferrer"
        className="bg-canyon-deep p-8 hover:bg-canyon transition group">
          <div className="text-xs uppercase tracking-widest text-ochre mb-2">{t.contact.whatsapp1}</div>
          <div className="font-display text-3xl group-hover:translate-x-1 transition">034 12 777 12</div>
        </a>
        {/* WhatsApp 2 */}
        <a href="https://wa.me/261341609115" target="_blank" rel="noopener noreferrer"
          className="bg-canyon-deep p-8 hover:bg-canyon transition group">
          <div className="text-xs uppercase tracking-widest text-ochre mb-2">{t.contact.whatsapp2}</div>
          <div className="font-display text-3xl group-hover:translate-x-1 transition">034 16 091 15</div>
        </a>
        {/* Email */}
        <a href="mailto:isalosud@gmail.com"
          className="bg-canyon-deep p-8 hover:bg-canyon transition group sm:col-span-2">
          <div className="text-xs uppercase tracking-widest text-ochre mb-2">{t.contact.website}</div>
          <div className="font-display text-3xl group-hover:translate-x-1 transition">isalosud@gmail.com</div>
        </a>
      </div>
    </div>

    <div className="mt-20 pt-10 border-t border-primary-foreground/10 max-w-5xl mx-auto w-full px-6 lg:px-10 flex justify-center">
      <Link
        to="/admin"
        aria-label="Espace admin — Signature PDG"
        className="group inline-flex flex-col items-center gap-1 px-6 py-3 border border-primary-foreground/20 hover:border-ochre hover:bg-ochre/5 transition"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-primary-foreground/50 group-hover:text-ochre transition">
          {t.contact.signature}
        </span>
        <span className="font-display italic text-xl text-primary-foreground/80 group-hover:text-ochre transition">
          {t.contact.pdg}
        </span>
      </Link>
    </div>
  </section>
  );
};

export default Contact;

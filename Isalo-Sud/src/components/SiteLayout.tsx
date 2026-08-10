import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
// import { Button } from "@/components/ui/button";
import logoImg from "@/assets/logo.webp";
import { useLang } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";

const SiteLayout = () => {
  const { pathname } = useLocation();
  const { t, lang, setLang } = useLang();
  const { theme, toggleTheme } = useTheme();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: "/", label: t.nav.home, end: true },
    { to: "/projet", label: t.nav.project },
    { to: "/circuits", label: t.nav.circuits },
    { to: "/souvenirs", label: t.nav.souvenirs },
    { to: "/guides", label: t.nav.guides },
    { to: "/ebook", label: t.nav.ebook },
    { to: "/contact", label: t.nav.contact },
  ];

  // Scroll to top on route change & close mobile menu
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setMenuOpen(false);
  }, [pathname]);

  // Hide header on scroll down
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80) setHidden(false);
      else if (y > lastY + 4) setHidden(true);
      else if (y < lastY - 4) setHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Helmet>
        <link rel="canonical" href={`https://isalo-sud-madagascar.up.railway.app${pathname === '/' ? '' : pathname}`} />
      </Helmet>
      {/* ── Header ── */}
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 h-20 md:h-24 bg-background/95 backdrop-blur-xl border-b border-border/40 transition-transform duration-500 ease-out",
          hidden ? "-translate-y-full" : "translate-y-0"
        )}
      >
        <div className="w-full px-6 lg:px-12 xl:px-16 h-full flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="w-16 h-16 md:w-20 md:h-20 shrink-0">
            <img 
              src={logoImg} 
              alt="Logo Isalo Sud" 
              className="w-full h-full object-contain drop-shadow-md opacity-90 transition-opacity hover:opacity-100" 
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 items-center gap-8 text-[15px] font-medium tracking-wide">
            {navItems.map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.end}
                className={({ isActive }) =>
                  cn(
                    "relative py-2 transition-colors duration-300 hover:text-primary",
                    "after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-primary after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-300",
                    isActive ? "text-primary after:scale-x-100" : "text-foreground/80"
                  )
                }
              >
                {i.label}
              </NavLink>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={() => setLang(lang === "fr" ? "en" : "fr")}
              className="flex items-center gap-1 text-xs uppercase tracking-widest text-foreground/70 hover:text-primary transition px-2 py-1 border border-border/50 hover:border-primary/50"
              aria-label="Change language"
            >
              <Globe size={13} />
              {lang === "fr" ? "EN" : "FR"}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-foreground/70 hover:text-primary transition hover:bg-muted rounded-sm"
              aria-label={theme === "dark" ? t.theme.light : t.theme.dark}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Book button (desktop) */}
            {/* <Button
              asChild
              size="sm"
              className="hidden md:inline-flex rounded-none bg-primary hover:bg-canyon-deep text-primary-foreground h-9 text-sm px-4"
            >
              <Link to="/contact">{t.nav.book}</Link>
            </Button> */}

            {/* Hamburger (mobile/tablet) */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden p-2 text-foreground/80 hover:text-primary transition"
              aria-label={menuOpen ? t.nav.close : t.nav.open}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile/Tablet menu overlay ── */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden transition-all duration-300",
          menuOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        {/* Backdrop */}
        <div
          className={cn(
            "absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMenuOpen(false)}
        />

        {/* Drawer */}
        <nav
          className={cn(
            "absolute top-0 pt-16 md:pt-20 inset-x-0 bg-background/95 backdrop-blur-xl border-b border-border/40 shadow-editorial transition-transform duration-300 ease-out text-foreground",
            menuOpen ? "translate-y-0" : "-translate-y-full"
          )}
        >
          <div className="flex flex-col py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "px-6 py-4 text-base font-medium border-b border-white/10 transition hover:bg-muted/50 hover:text-ochre",
                    isActive ? "text-ochre bg-muted/30" : "text-foreground/80"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {/* Book CTA inside mobile menu */}
            {/* <div className="px-6 pt-5 pb-2">
              <Button
                asChild
                className="w-full rounded-none bg-primary hover:bg-canyon-deep text-primary-foreground"
              >
                <Link to="/contact">{t.nav.book}</Link>
              </Button>
            </div> */}
          </div>
        </nav>
      </div>

      {/* ── Page content ── */}
      <main className="flex-1 pt-16 md:pt-20">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="bg-ink text-primary-foreground/60 py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-wrap gap-4 justify-between items-center text-sm">
          <div className="font-display text-primary-foreground">ISALO SUD · Madagascar</div>
          <span>© {new Date().getFullYear()} — Andohanilakaka</span>
        </div>
      </footer>
    </div>
  );
};

export default SiteLayout;

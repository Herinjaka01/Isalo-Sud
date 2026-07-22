import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/contexts/LanguageContext";

const Admin = () => {
  const { t } = useLang();
  const { user, isAdmin, loading, login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) navigate("/admin/dashboard");
  }, [loading, user, isAdmin, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return (
    <div className="py-32 flex justify-center text-muted-foreground">
      <div className="spinner-isalo" />
    </div>
  );

  if (user && !isAdmin) {
    return (
      <section className="py-24 md:py-32">
        <div className="max-w-md mx-auto px-6 text-center">
          <h1 className="font-display text-3xl mb-4">{t.admin.denied}</h1>
          <p className="text-muted-foreground mb-6">
            {t.admin.denied_desc}
          </p>
          <Button onClick={() => { logout(); }} variant="outline">
            {t.admin.logout}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 md:py-32">
      <div className="max-w-md mx-auto px-6">
        <h1 className="font-display text-3xl md:text-4xl mb-2">{t.admin.title}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t.admin.subtitle}</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            type="email"
            placeholder={t.admin.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="rounded-none"
          />
          <Input
            type="password"
            placeholder={t.admin.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="rounded-none"
          />
          <Button type="submit" disabled={busy} className="w-full rounded-none">
            {busy ? (
              <div className="flex items-center gap-2 justify-center">
                <div className="spinner-isalo-sm" />
                <span>{t.admin.logging}</span>
              </div>
            ) : (
              t.admin.login
            )}
          </Button>
        </form>
      </div>
    </section>
  );
};

export default Admin;

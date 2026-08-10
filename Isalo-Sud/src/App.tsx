import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import SiteLayout from "./components/SiteLayout";
import Admin from "./pages/Admin";
import AdminDashboard from "./pages/AdminDashboard";
import Circuits from "./pages/Circuits";
import Contact from "./pages/Contact";
import Ebook from "./pages/Ebook";
import Guides from "./pages/Guides";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Projet from "./pages/Projet";
import Souvenirs from "./pages/Souvenirs";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<Index />} />
                <Route path="/projet" element={<Projet />} />
                <Route path="/circuits" element={<Circuits />} />
                <Route path="/souvenirs" element={<Souvenirs />} />
                <Route path="/guides" element={<Guides />} />
                <Route path="/ebook" element={<Ebook />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
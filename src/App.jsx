import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import VelIntro from "./components/VelIntro";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import ServicesSection from "./components/ServicesSection";
import ProductsSection from "./components/ProductsSection";
import WorkSection from "./components/WorkSection";
import WhyUsSection from "./components/WhyUsSection";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import ProjectModal from "./components/ProjectModal";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { apiRequest } from "./services/apiClient";

const ProtectedRoute = lazy(() => import("./components/admin/ProtectedRoute"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminLoginPage = lazy(() => import("./pages/admin/AdminLoginPage"));
const DashboardPage = lazy(() => import("./pages/admin/DashboardPage"));
const ProductsPage = lazy(() => import("./pages/admin/ProductsPage"));
const ClientProductsPage = lazy(() => import("./pages/admin/ClientProductsPage"));
const ClientsPage = lazy(() => import("./pages/admin/ClientsPage"));
const ServicesPage = lazy(() => import("./pages/admin/ServicesPage"));
const PortfolioPage = lazy(() => import("./pages/admin/PortfolioPage"));
const EnquiriesPage = lazy(() => import("./pages/admin/EnquiriesPage"));
const MediaLibraryPage = lazy(() => import("./pages/admin/MediaLibraryPage"));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage"));

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function PublicSite() {
  const [introComplete, setIntroComplete] = useState(() => prefersReducedMotion());
  const [introRunId, setIntroRunId] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const [selectedProject, setSelectedProject] = useState(null);
  const [publicProducts, setPublicProducts] = useState([]);
  const lastTriggerRef = useRef(null);

  useScrollReveal();

  useEffect(() => {
    apiRequest("/public/home", { method: "GET" })
      .then((res) => {
        if (Array.isArray(res?.products)) {
          setPublicProducts(res.products);
        }
      })
      .catch(() => {
        // Public site gracefully falls back to static siteData when backend is offline
      });
  }, []);

  useEffect(() => {
    if (!introComplete) return;

    const sections = document.querySelectorAll("main section[id]");
    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            if (id) setActiveSection(id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [introComplete]);

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setIntroRunId((prev) => prev + 1);
    setIntroComplete(false);
  }, []);

  const handleSelectProject = useCallback((project, triggerEl) => {
    lastTriggerRef.current = triggerEl;
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
  }, []);

  const canReplay = !prefersReducedMotion();

  return (
    <>
      {!introComplete && <VelIntro key={introRunId} onComplete={handleIntroComplete} />}

      <div
        className={`site-shell ${introComplete ? "is-visible" : "is-hidden"}`}
        aria-hidden={!introComplete}
      >
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>

        <Navbar activeSection={activeSection} />

        <main id="main-content">
          <HeroSection onReplayIntro={handleReplayIntro} canReplay={canReplay} />
          <AboutSection />
          <ServicesSection />
          <ProductsSection products={publicProducts} />
          <WorkSection onSelectProject={handleSelectProject} />
          <WhyUsSection />
          <ContactSection />
        </main>

        <Footer />

        <ProjectModal project={selectedProject} onClose={handleCloseModal} />
      </div>
    </>
  );
}

function AdminSuspenseFallback() {
  return (
    <div className="admin-loading-screen">
      <div className="admin-spinner" aria-hidden="true" />
      <p>Loading Admin Console...</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
          <Suspense fallback={<AdminSuspenseFallback />}>
            <Routes>
              <Route path="/" element={<PublicSite />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="client-products" element={<ClientProductsPage />} />
                  <Route path="clients" element={<ClientsPage />} />
                  <Route path="services" element={<ServicesPage />} />
                  <Route path="portfolio" element={<PortfolioPage />} />
                  <Route path="enquiries" element={<EnquiriesPage />} />
                  <Route path="media" element={<MediaLibraryPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
    </BrowserRouter>
  );
}

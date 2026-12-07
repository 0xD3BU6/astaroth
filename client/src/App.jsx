import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BackToTop from './components/BackToTop.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import CrtToggle from './components/CrtToggle.jsx';
import Mascot from './components/Mascot.jsx';
import PartyMode from './components/PartyMode.jsx';
import { AdminAuthProvider } from './context/AdminAuth.jsx';

import Home from './pages/Home.jsx';
import AllPosts from './pages/AllPosts.jsx';
import Projects from './pages/Projects.jsx';
import Ctf from './pages/Ctf.jsx';
import Post from './pages/Post.jsx';
import TagDetail from './pages/TagDetail.jsx';
import Search from './pages/Search.jsx';
import Stats from './pages/Stats.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminGate from './pages/admin/AdminGate.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminEditor from './pages/admin/AdminEditor.jsx';

export default function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <AdminAuthProvider>
      <div className="app-shell">
        <ScrollToTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/all" element={<AllPosts />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/ctf" element={<Ctf />} />
            {/* no /tags index — tag badges still link straight to a tag's posts */}
            <Route path="/tags/:tag" element={<TagDetail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* admin — every route behind the key gate */}
            <Route
              path="/admin"
              element={
                <AdminGate>
                  <AdminDashboard />
                </AdminGate>
              }
            />
            <Route
              path="/admin/new"
              element={
                <AdminGate>
                  <AdminEditor />
                </AdminGate>
              }
            />
            <Route
              path="/admin/edit/:slug"
              element={
                <AdminGate>
                  <AdminEditor />
                </AdminGate>
              }
            />

            <Route path="/:slug" element={<Post />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <BackToTop />
        {/* film grain sits over everything, always on but barely there */}
        <div className="grain-overlay" aria-hidden="true" />
        {!isAdmin && (
          <>
            <CrtToggle />
            <Mascot />
            <PartyMode />
          </>
        )}
      </div>
    </AdminAuthProvider>
  );
}

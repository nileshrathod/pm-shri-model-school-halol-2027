import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { SchoolDataProvider } from './contexts/SchoolDataContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { CalendarPage } from './pages/CalendarPage';
import { GalleryPage } from './pages/GalleryPage';
import { AlbumDetailPage } from './pages/AlbumDetailPage';
import { VideosPage } from './pages/VideosPage';
import { ResultsPage } from './pages/ResultsPage';
import { FormsPage } from './pages/FormsPage';
import { StaffPage } from './pages/StaffPage';
import { StaffDetailPage } from './pages/StaffDetailPage';
import { NoticesPage } from './pages/NoticesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SchoolDataProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/events/:eventId" element={<EventDetailPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/gallery/:albumId" element={<AlbumDetailPage />} />
                <Route path="/videos" element={<VideosPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/forms" element={<FormsPage />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/staff/:staffId" element={<StaffDetailPage />} />
                <Route path="/notices" element={<NoticesPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </SchoolDataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

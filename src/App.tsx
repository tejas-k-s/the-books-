import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/ui/Toast'
import { Navbar } from '@/components/layout/Navbar'
import { Layout } from '@/components/layout/Layout'
import { Home } from '@/pages/Home'
import { Explore } from '@/pages/Explore'
import { FreeLibrary } from '@/pages/FreeLibrary'
import { SearchPage } from '@/pages/SearchPage'
import { BookDetail } from '@/pages/BookDetail'
import { Reader } from '@/pages/Reader'
import { Listen } from '@/pages/Listen'
import { EbookReader } from '@/pages/EbookReader'
import { SummaryPage } from '@/pages/SummaryPage'
import { Library } from '@/pages/Library'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { AuthorRegister } from '@/pages/auth/AuthorRegister'
import { StudioLayout } from '@/pages/author/StudioLayout'
import { StudioOverview } from '@/pages/author/Overview'
import { MyBooksPage } from '@/pages/author/MyBooks'
import { AuthorsPage } from '@/pages/Authors'
import { WishlistPage } from '@/pages/Wishlist'
import { OrdersPage } from '@/pages/Orders'
import { ProfilePage } from '@/pages/Profile'
import { Categories } from '@/pages/Categories'
import { About } from '@/pages/About'
import { MoodPage } from '@/pages/MoodPage'
import { Stats } from '@/pages/Stats'
import { ReadingAssistant } from '@/pages/ReadingAssistant'
import { NotFound } from '@/pages/NotFound'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Navbar />
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/free" element={<FreeLibrary />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/books/:key" element={<BookDetail />} />
                <Route path="/books/:key/read" element={<Reader />} />
                <Route path="/books/:key/listen" element={<Listen />} />
                <Route path="/books/:key/assistant" element={<ReadingAssistant />} />
                <Route path="/books/:key/summary" element={<SummaryPage />} />
                <Route path="/ebook/:provider/:bookId" element={<EbookReader />} />
                <Route path="/library" element={<Library />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/author/register" element={<AuthorRegister />} />
                <Route path="/author/studio" element={<StudioLayout />}>
                  <Route index element={<StudioOverview />} />
                  <Route path="books" element={<MyBooksPage />} />
                </Route>
                <Route path="/authors" element={<AuthorsPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/mood" element={<MoodPage />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

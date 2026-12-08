export type EbookFormat = 'epub' | 'pdf' | 'txt' | 'html'

export type AccessType = 'full_text' | 'preview' | 'external_link' | 'metadata_only'

export interface EbookSource {
  provider: 'gutenberg' | 'standard_ebooks' | 'oapen' | 'doab' | 'open_library' | 'internet_archive'
  source_book_id: string
  source_url: string
  ebook_format: EbookFormat
  ebook_file_url: string | null
  cover_url: string | null
  licence_name: string | null
  licence_url: string | null
  redistribution_allowed: boolean
  access_type: AccessType
}

export interface Book {
  id?: string
  external_book_id?: string
  key?: string
  title: string
  author?: string | null
  description?: string | null
  cover_url?: string | null
  language?: string | null
  publication_year?: number | null
  subjects?: string[] | null
  source?: string | null
  availability_type?: string | null
  full_text_url?: string | null
  preview_url?: string | null
  isbn?: string[] | null
  publisher?: string[] | null
  page_count?: number | null
  chapters?: Chapter[]
  rating?: number | null
  /* Ebook integration fields */
  ebook_format?: EbookFormat
  ebook_file_url?: string | null
  source_provider?: string | null
  source_book_id?: string | null
  source_url?: string | null
  licence_name?: string | null
  licence_url?: string | null
  redistribution_allowed?: boolean
  access_type?: AccessType
}

export interface Chapter {
  id: string
  title: string
  content?: string
  content_url?: string | null
  index: number
  word_count?: number
  summary?: string | null
}

export interface Summary {
  id?: string
  book_id?: string
  summary_type: '30s' | '2min' | '5min' | 'chapter' | 'takeaways'
  summary_content: string
  source?: string | null
  chapter_id?: string | null
  created_at?: string
}

export interface UserLibraryItem {
  id?: string
  user_id?: string
  book_id?: string
  status: 'to_read' | 'reading' | 'completed' | 'saved'
  reading_progress?: number
  listening_progress?: number
  last_position?: string | null
  current_chapter?: string | null
  current_chapter_index?: number | null
  progress_percentage?: number
  last_read_at?: string
  added_at?: string
  updated_at?: string
  book?: Book
}

export interface Bookmark {
  id?: string
  user_id?: string
  book_id?: string
  chapter?: string | null
  chapter_index?: number | null
  position?: number | null
  bookmark_title?: string | null
  created_at?: string
}

export interface ReadingNote {
  id?: string
  user_id?: string
  book_id?: string
  chapter?: string | null
  chapter_index?: number | null
  note_content: string
  created_at?: string
  updated_at?: string
}

export interface ReadingHistory {
  id?: string
  user_id?: string
  book_id?: string
  reading_duration?: number
  last_position?: string | null
  last_chapter_index?: number | null
  accessed_at?: string
  book?: Book
}

export interface UserPreferences {
  id?: string
  user_id?: string
  preferred_genres?: string[]
  preferred_theme?: 'dark' | 'light' | 'sepia'
  preferred_font_size?: number
  preferred_reading_mode?: 'read' | 'listen'
}

export interface Profile {
  id: string
  username?: string | null
  email?: string | null
  avatar_url?: string | null
  preferred_language?: string | null
  created_at?: string
}

export interface Mood {
  id: string
  label: string
  emoji: string
  description: string
  subjects: string[]
}

export interface MoodRecommendation {
  book: Book
  reason: string
  mood: Mood
}

export type Theme = 'dark' | 'light' | 'sepia'

export interface ReadingSettings {
  fontSize: number
  lineSpacing: number
  width: 'narrow' | 'medium' | 'wide'
  fontFamily: 'serif' | 'sans' | 'mono'
  theme: Theme
}

export interface TTSState {
  playing: boolean
  paused: boolean
  currentParagraphIndex: number
  totalParagraphs: number
  rate: number
  voice: SpeechSynthesisVoice | null
  volume: number
  chapterIndex: number
  totalChapters: number
}

export interface SearchFilters {
  query?: string
  author?: string
  subject?: string
  language?: string
  publish_year?: string
  availability?: string
  page?: number
  limit?: number
}

export interface SearchResult {
  books: Book[]
  total: number
  page: number
  limit?: number
  totalPages?: number
}

/* ── Publishing ecosystem types ── */

export type UserRole = 'reader' | 'author' | 'admin'

export type AuthorStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export type PublicationStatus =
  | 'draft'
  | 'submitted_for_review'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'suspended'

export type BookFormat = 'digital_pdf' | 'digital_epub' | 'paperback' | 'hardcover'

export type FulfilmentType = 'author_managed' | 'print_on_demand'

export type OrderStatus =
  | 'order_placed'
  | 'payment_confirmed'
  | 'processing'
  | 'ready_for_dispatch'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'refunded'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'

export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed'

export interface Profile {
  id: string
  role?: UserRole
  username?: string | null
  full_name?: string | null
  email?: string | null
  avatar_url?: string | null
  phone?: string | null
  country?: string | null
  bio?: string | null
  preferred_language?: string | null
  email_verified?: boolean
  author_approved?: boolean
  author_status?: AuthorStatus | null
  created_at?: string
}

export interface Author {
  id: string
  user_id: string
  pen_name?: string | null
  biography?: string | null
  avatar_url?: string | null
  storefront_slug?: string | null
  country?: string | null
  preferred_language?: string
  writing_genres?: string[]
  social_links?: Record<string, string>
  website?: string | null
  verification_status?: AuthorStatus
  copyright_declaration?: boolean
  terms_agreed?: boolean
  identity_verified?: boolean
  admin_feedback?: string | null
  reviewed_at?: string | null
  commission_rate?: number
  payout_email?: string | null
  payout_bank?: string | null
  payout_ifsc?: string | null
  payout_account?: string | null
  created_at?: string
  updated_at?: string
}

export interface AuthorBook {
  id: string
  author_id: string
  title: string
  subtitle?: string | null
  description?: string | null
  synopsis?: string | null
  genre?: string | null
  subgenre?: string | null
  language?: string | null
  publication_date?: string | null
  isbn?: string | null
  edition?: string | null
  page_count?: number | null
  copyright_info?: string | null
  keywords?: string[]
  age_suitability?: string | null
  table_of_contents?: any[]
  cover_url?: string | null
  back_cover_url?: string | null
  spine_url?: string | null
  publication_status?: PublicationStatus
  admin_feedback?: string | null
  reviewed_at?: string | null
  is_free?: boolean
  digital_price?: number
  currency?: string
  avg_rating?: number
  review_count?: number
  total_views?: number
  total_sales?: number
  featured?: boolean
  created_at?: string
  updated_at?: string
  author?: Author
  editions?: BookEdition[]
}

export interface BookEdition {
  id: string
  book_id: string
  format: BookFormat
  file_storage_path?: string | null
  preview_file_path?: string | null
  price?: number
  currency?: string
  isbn?: string | null
  page_count?: number | null
  dimensions?: string | null
  paper_type?: string | null
  cover_type?: string | null
  printing_type?: 'bw' | 'color' | null
  stock_quantity?: number
  fulfilment_type?: FulfilmentType
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface Inventory {
  id: string
  edition_id: string
  stock_quantity: number
  reserved_quantity?: number
  fulfilment_type?: FulfilmentType
  last_restocked?: string | null
  created_at?: string
  updated_at?: string
}

export interface Order {
  id: string
  customer_id: string
  order_number: string
  subtotal: number
  shipping_cost: number
  tax_amount: number
  total_amount: number
  currency?: string
  payment_status?: PaymentStatus
  order_status?: OrderStatus
  customer_name?: string | null
  customer_email?: string | null
  customer_phone?: string | null
  shipping_address?: string | null
  postal_code?: string | null
  state?: string | null
  country?: string | null
  tracking_number?: string | null
  tracking_url?: string | null
  admin_notes?: string | null
  created_at?: string
  updated_at?: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  edition_id: string
  author_id: string
  quantity: number
  unit_price: number
  author_earning: number
  commission: number
  currency?: string
  created_at?: string
  edition?: BookEdition
}

export interface Payment {
  id: string
  order_id: string
  payment_provider?: string
  provider_reference?: string | null
  amount: number
  currency?: string
  payment_status?: PaymentStatus
  paid_at?: string | null
  raw_response?: any
  created_at?: string
}

export interface RoyaltyLedger {
  id: string
  author_id: string
  order_item_id?: string | null
  gross_amount: number
  commission: number
  deductions: number
  net_amount: number
  currency?: string
  payout_status?: PayoutStatus
  created_at?: string
}

export interface Payout {
  id: string
  author_id: string
  amount: number
  currency?: string
  payout_status?: PayoutStatus
  transaction_reference?: string | null
  paid_at?: string | null
  created_at?: string
}

export interface Review {
  id: string
  user_id: string
  book_id: string
  order_id?: string | null
  rating: number
  review_text?: string | null
  is_verified_purchase?: boolean
  created_at?: string
  user?: Profile
}

export interface WishlistItem {
  id: string
  user_id: string
  book_id: string
  created_at?: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message?: string | null
  type?: string
  read_status?: boolean
  created_at?: string
}

export interface BookSubmission {
  id: string
  book_id: string
  submitted_by: string
  review_status?: string
  admin_feedback?: string | null
  reviewed_by?: string | null
  reviewed_at?: string | null
  created_at?: string
}

export interface AuthorFollow {
  id: string
  follower_id: string
  author_id: string
  created_at?: string
}

/* ── Cart types (client-side) ── */

export interface CartItem {
  editionId: string
  bookId: string
  title: string
  author: string
  coverUrl?: string | null
  format: BookFormat
  price: number
  currency: string
  quantity: number
  isDigital: boolean
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  shippingCost: number
  taxAmount: number
  total: number
  currency: string
}

export interface AuthorStats {
  totalPublishedBooks: number
  totalPendingBooks: number
  totalSales: number
  totalDigitalDownloads: number
  physicalBookOrders: number
  estimatedEarnings: number
  availablePayoutBalance: number
  monthlyRevenue: number
  recentOrders: Order[]
  recentActivity: any[]
}

export interface StorefrontSettings {
  bannerUrl?: string | null
  profileImageUrl?: string | null
  shortIntroduction?: string | null
  featuredBookIds?: string[]
  socialLinks?: Record<string, string>
  accentColor?: string
}

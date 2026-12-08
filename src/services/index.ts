import { ebookService } from './ebookService'
import { gutenbergService } from './gutenbergService'
import { standardEbooksService } from './standardEbooksService'
import { oapenService } from './oapenService'
import { doabService } from './doabService'

// Register all ebook providers
ebookService.registerProvider(gutenbergService)
ebookService.registerProvider(standardEbooksService)
ebookService.registerProvider(oapenService)
ebookService.registerProvider(doabService)

export type { NormalizedEbook, EbookSearchResult, EbookProvider } from './ebookService'

export { ebookService, gutenbergService, standardEbooksService, oapenService, doabService }
import storefrontDefaults from '../data/storefrontSettings.js'

export const adminTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'orders', label: 'Orders' },
  { id: 'customers', label: 'Customers' },
  { id: 'storefront', label: 'Storefront' },
]

export const orderStatusOptions = [
  'Processing',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
]

export const emptyProductForm = {
  name: '',
  slug: '',
  collection: 'Necklaces',
  categorySlug: 'necklaces',
  shortDescription: '',
  description: '',
  material: '',
  price: '',
  oldPrice: '',
  inventory: '',
  rating: '4.8',
  reviewsCount: '0',
  images: '/products/aurora-cascade.jpg',
  features: 'Gift-ready box\nDaily wear appeal',
  details: 'Add your product details here',
  featured: true,
}

export const emptyCategoryForm = {
  name: '',
  slug: '',
  description: '',
}

export function textToList(text) {
  return text
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function listToText(items) {
  return Array.isArray(items) ? items.join('\n') : ''
}

function ensureCards(cards, fallbackCards) {
  return Array.from({ length: 3 }, (_, index) => ({
    title: cards?.[index]?.title || fallbackCards[index]?.title || '',
    copy: cards?.[index]?.copy || fallbackCards[index]?.copy || '',
  }))
}

function ensureLookbookShots(shots, fallbackShots) {
  return Array.from({ length: 3 }, (_, index) => ({
    image: shots?.[index]?.image || fallbackShots[index]?.image || '',
    title: shots?.[index]?.title || fallbackShots[index]?.title || '',
    copy: shots?.[index]?.copy || fallbackShots[index]?.copy || '',
  }))
}

export function createProductFormFromProduct(product) {
  return {
    name: product.name || '',
    slug: product.slug || '',
    collection: product.collection || 'Necklaces',
    categorySlug: product.category?.slug || product.collection?.toLowerCase() || 'necklaces',
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    material: product.material || '',
    price: product.price ?? '',
    oldPrice: product.oldPrice ?? '',
    inventory: product.inventory ?? '',
    rating: product.rating ?? '4.8',
    reviewsCount: product.reviewsCount ?? '0',
    images: (product.images || []).join(', '),
    features: listToText(product.features),
    details: listToText(product.details),
    featured: Boolean(product.featured),
  }
}

export function createCategoryFormFromCategory(category) {
  return {
    name: category.name || '',
    slug: category.slug || '',
    description: category.description || '',
  }
}

export function createSettingsFormFromSettings(settings = storefrontDefaults) {
  return {
    brandName: settings.brandName || '',
    brandTagline: settings.brandTagline || '',
    heroEyebrow: settings.heroEyebrow || '',
    heroTitle: settings.heroTitle || '',
    heroLead: settings.heroLead || '',
    announcementText: settings.announcementText || '',
    footerHeading: settings.footerHeading || '',
    footerCopy: settings.footerCopy || '',
    supportEmail: settings.supportEmail || '',
    supportPhone: settings.supportPhone || '',
    supportLocation: settings.supportLocation || '',
    featuredSectionTitle: settings.featuredSectionTitle || '',
    featuredSectionDescription: settings.featuredSectionDescription || '',
    serviceCards: listToText(settings.serviceCards),
    collectionCards: ensureCards(
      settings.collectionCards,
      storefrontDefaults.collectionCards,
    ),
    lookbookShots: ensureLookbookShots(
      settings.lookbookShots,
      storefrontDefaults.lookbookShots,
    ),
  }
}

export function formatDate(value) {
  if (!value) {
    return 'No orders yet'
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

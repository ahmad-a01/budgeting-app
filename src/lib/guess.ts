import type { Bucket } from './budget'

/**
 * Which bucket a spend probably belongs in, from whatever was typed.
 *
 * It all runs on the phone, with no network calls: a word list for each
 * bucket, plus a forgiving match so typos ("grocerys", "coffe") and short
 * forms ("groc") still land. Your own past logs come first, because you know
 * your money best: see `bucketForLabel` in spends.ts.
 */

/** Words and short phrases that usually mean each bucket. Lowercase, no punctuation. */
const WORDS: Record<Bucket, string[]> = {
  needs: [
    // Food at home
    'groceries', 'grocery', 'supermarket', 'food shop', 'produce', 'milk', 'bread', 'eggs', 'meat', 'vegetables', 'fruit',
    'costco', 'walmart', 'aldi', 'kroger', 'safeway', 'publix', 'trader joes', 'whole foods', 'lidl', 'heb', 'wegmans', 'sams club',
    // Getting around
    'gas', 'fuel', 'petrol', 'diesel', 'shell', 'chevron', 'exxon', 'bp', 'mobil', 'parking', 'toll', 'tolls', 'bus', 'train',
    'subway', 'metro', 'transit', 'commute', 'metrocard', 'car payment', 'car insurance', 'oil change', 'tires', 'tire', 'car repair', 'registration',
    // Home and bills
    'rent', 'mortgage', 'electricity', 'electric', 'power bill', 'water', 'water bill', 'sewer', 'trash', 'utilities', 'utility',
    'internet', 'wifi', 'phone bill', 'cell', 'heating', 'insurance', 'renters insurance', 'home insurance', 'repairs', 'plumber',
    'laundry', 'detergent', 'toilet paper', 'cleaning', 'household', 'toiletries', 'soap', 'shampoo', 'toothpaste',
    // Health and care
    'doctor', 'dentist', 'pharmacy', 'medicine', 'meds', 'prescription', 'copay', 'hospital', 'clinic', 'therapy', 'glasses',
    'contacts', 'cvs', 'walgreens', 'health insurance', 'childcare', 'daycare', 'babysitter', 'diapers', 'formula', 'school',
    'tuition', 'textbooks', 'vet', 'pet food', 'dog food', 'cat food',
    // Paying things down
    'credit card', 'card payment', 'loan', 'student loan', 'debt', 'tax', 'taxes', 'fees', 'bank fee',
  ],
  future: [
    'savings', 'saving', 'save', 'saved', 'emergency fund', 'rainy day', 'invest', 'investing', 'investment', 'investments',
    'stocks', 'stock', 'shares', 'etf', 'index fund', 'mutual fund', 'roth', 'ira', 'roth ira', '401k', 'retirement', 'pension',
    'brokerage', 'vanguard', 'fidelity', 'schwab', 'robinhood', 'hysa', 'high yield', 'bonds', 'crypto', 'bitcoin',
    'nest egg', 'sinking fund', 'down payment', 'put away', 'transfer to savings',
  ],
  wants: [
    // Eating and drinking out
    'takeout', 'take out', 'delivery', 'doordash', 'uber eats', 'grubhub', 'postmates', 'restaurant', 'dinner out', 'lunch out',
    'brunch', 'dinner', 'lunch', 'breakfast', 'coffee', 'starbucks', 'latte', 'cafe', 'boba', 'tea', 'bakery', 'dessert', 'ice cream',
    'snacks', 'snack', 'candy', 'pizza', 'burger', 'burgers', 'sushi', 'tacos', 'mcdonalds', 'chipotle', 'chick fil a', 'wendys',
    'drinks', 'bar', 'beer', 'wine', 'cocktails', 'alcohol', 'liquor',
    // Fun
    'movie', 'movies', 'cinema', 'concert', 'tickets', 'show', 'game', 'games', 'gaming', 'steam', 'playstation', 'xbox', 'nintendo',
    'netflix', 'spotify', 'hulu', 'disney', 'hbo', 'max', 'youtube', 'apple music', 'prime', 'subscription', 'streaming', 'twitch',
    'hobby', 'books', 'book', 'kindle', 'music', 'art supplies', 'crafts', 'golf', 'bowling', 'museum', 'zoo', 'party', 'night out',
    // Shopping and treats
    'shopping', 'clothes', 'clothing', 'shoes', 'sneakers', 'jacket', 'dress', 'jewelry', 'watch', 'bag', 'amazon', 'target',
    'mall', 'online order', 'gadget', 'headphones', 'decor', 'plants', 'flowers', 'gift', 'gifts', 'present', 'birthday',
    'makeup', 'skincare', 'perfume', 'haircut', 'hair', 'nails', 'salon', 'spa', 'massage', 'gym', 'fitness', 'yoga', 'class',
    // Going places
    'uber', 'lyft', 'taxi', 'trip', 'travel', 'flight', 'flights', 'hotel', 'airbnb', 'vacation', 'holiday', 'weekend away',
    'treat', 'fun', 'splurge', 'impulse', 'lottery',
  ],
}

const BUCKET_ORDER: Bucket[] = ['needs', 'future', 'wants']

/** "Trader Joe's!" -> "trader joes". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** How many single-letter edits turn one word into the other (swapping two neighbours counts as one). */
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1
  const cols = b.length + 1
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

/** Short words have to match exactly; longer ones may have a typo or two. */
function allowedEdits(word: string): number {
  if (word.length <= 3) return 0
  if (word.length <= 6) return 1
  return 2
}

/** True when a typed word is close enough to a known word: a typo, or the start of it ("groc"). */
function closeTo(typed: string, known: string): boolean {
  if (typed === known) return true
  if (typed.length >= 4 && known.startsWith(typed)) return true
  const edits = allowedEdits(known)
  return edits > 0 && Math.abs(typed.length - known.length) <= edits && editDistance(typed, known) <= edits
}

/**
 * Score each bucket for some typed text, and return the best, or undefined
 * when nothing matched. Whole phrases ("uber eats") beat single words ("uber"),
 * exact words beat typos, and longer matches beat shorter ones.
 */
export function guessBucket(text: string): Bucket | undefined {
  const typed = normalize(text)
  if (typed.length < 2) return undefined
  const padded = ` ${typed} `
  const typedWords = typed.split(' ')

  let best: { bucket: Bucket; score: number } | undefined
  for (const bucket of BUCKET_ORDER) {
    for (const entry of WORDS[bucket]) {
      let score = 0
      if (padded.includes(` ${entry} `)) {
        // An exact word or phrase. Longer phrases are more telling.
        score = 100 + entry.length * 2
      } else if (!entry.includes(' ')) {
        // A typo or the start of one word.
        if (typedWords.some((w) => w.length >= 3 && closeTo(w, entry))) score = 50 + entry.length
      }
      if (score > (best?.score ?? 0)) best = { bucket, score }
    }
  }
  return best?.bucket
}

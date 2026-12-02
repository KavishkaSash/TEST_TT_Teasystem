// Enhanced search function that prioritizes matches from first letters
const searchInTextWithScoring = (text: string, query: string): { matches: boolean; score: number } => {
    if (!text || !query) return { matches: true, score: 0 }

    const searchText = text.toLowerCase()
    const searchTerm = query.toLowerCase().trim()

    if (!searchTerm) return { matches: true, score: 0 }

    // Exact match (highest priority)
    if (searchText === searchTerm) return { matches: true, score: 100 }

    // Starts with search term (very high priority)
    if (searchText.startsWith(searchTerm)) return { matches: true, score: 90 }

    // Word starts with search term (high priority)
    const words = searchText.split(/[\s\-_.,]+/)
    const wordStartMatch = words.some(word => word.startsWith(searchTerm))
    if (wordStartMatch) return { matches: true, score: 80 }

    // Contains exact substring (medium priority)
    if (searchText.includes(searchTerm)) return { matches: true, score: 60 }

    // Partial word matches (lower priority)
    const partialMatch = words.some(word => word.includes(searchTerm))
    if (partialMatch) return { matches: true, score: 40 }

    return { matches: false, score: 0 }
}
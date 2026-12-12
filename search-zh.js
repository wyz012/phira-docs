// mdBook's English search pipeline trims Han characters. Match Chinese queries
// against the same stored sections without loading a second search index.
(() => {
    const Index = window.elasticlunr?.Index;
    if (!Index) return;
    const load = Index.load;
    Index.load = function (data) {
        const index = load.call(this, data);
        const docs = index.documentStore?.docs;
        if (!docs || !docs[0]?.breadcrumbs) return index;

        const search = index.search;
        index.search = function (query, options) {
            if (!/\p{Script=Han}/u.test(query)) return search.call(this, query, options);
            const terms = query.trim().toLowerCase().split(/\s+/);
            const results = [];
            for (const [ref, doc] of Object.entries(docs)) {
                const title = doc.title.toLowerCase();
                const body = doc.body.toLowerCase();
                const path = doc.breadcrumbs.toLowerCase();
                let score = 0;
                for (const term of terms) {
                    if (title === term) score += 20;
                    else if (title.includes(term)) score += 10;
                    else if (body.includes(term)) score += 3;
                    else if (path.includes(term)) score += 1;
                    else { score = 0; break; }
                }
                if (score) results.push({ ref, doc, score });
            }
            return results.sort((a, b) => b.score - a.score);
        };
        return index;
    };
})();

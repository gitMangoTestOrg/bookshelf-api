// Keeps books whose title or author contains ?q=, ignoring case and accents.
const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default {
  apply({ items, query }) {
    const q = (query.q ?? '').trim();
    if (!q) return items;
    const needle = q.toLowerCase();
    return items.filter((b) => fold(b.title).includes(needle) || fold(b.author ?? '').includes(needle));
  },
};

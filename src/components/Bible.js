import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { safeId } from '../saved';
import { displayRef } from '../i18n';
import './Bible.css';

const OT_COUNT = 39;
const HINT_SEEN_KEY = 'hopeverse_bible_saved_once';

function parseReference(query, books) {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^([1-3]?\s?[A-Za-z][A-Za-z ]*?)\s*(\d+)?(?::(\d+))?$/);
  if (!match) return null;
  const rawBook = match[1].trim().toLowerCase().replace(/\s+/g, ' ');
  const chapter = match[2];
  const verse = match[3];
  const found = books.find((b) => b.toLowerCase() === rawBook)
    || books.find((b) => b.toLowerCase().startsWith(rawBook));
  if (!found) return null;
  return { book: found, chapter: chapter || null, verse: verse || null };
}

function Bible({ user }) {
  const navigate = useNavigate();
  const [bible, setBible] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [view, setView] = useState('books');
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [highlights, setHighlights] = useState(new Set());
  const [jumpVerse, setJumpVerse] = useState(null);

  useEffect(() => {
    fetch('/bible/bsb.json')
      .then((r) => {
        if (!r.ok) throw new Error('failed to load');
        return r.json();
      })
      .then(setBible)
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    if (!user) return;
    getDocs(collection(db, 'users', user.uid, 'highlights')).then((snap) => {
      const keys = new Set();
      snap.forEach((d) => keys.add(d.id));
      setHighlights(keys);
    });
  }, [user]);

  const books = useMemo(() => (bible ? Object.keys(bible) : []), [bible]);

  // Tapping a verse saves it to Saved Verses; a short message confirms each tap.
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [savedOnce, setSavedOnce] = useState(() => {
    try { return window.localStorage.getItem(HINT_SEEN_KEY) === 'yes'; } catch (e) { return false; }
  });

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = useCallback((next) => {
    clearTimeout(toastTimer.current);
    setToast({ ...next, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const toggleHighlight = useCallback((book, chapter, verse, text) => {
    if (!user) return;
    const id = safeId(book, chapter, verse);
    const ref = doc(db, 'users', user.uid, 'highlights', id);
    const isHighlighted = highlights.has(id);
    const label = displayRef(book, chapter, verse);
    const next = new Set(highlights);
    if (isHighlighted) {
      next.delete(id);
      setHighlights(next);
      showToast({ kind: 'removed', text: `Removed ${label} from Saved` });
      deleteDoc(ref).catch(() => {
        setHighlights((prev) => new Set(prev).add(id));
        showToast({ kind: 'error', text: `Couldn\u2019t remove ${label}. Please try again.` });
      });
    } else {
      next.add(id);
      setHighlights(next);
      showToast({ kind: 'saved', text: `Saved ${label}` });
      if (!savedOnce) {
        setSavedOnce(true);
        try { window.localStorage.setItem(HINT_SEEN_KEY, 'yes'); } catch (e) {}
      }
      setDoc(ref, { book, chapter: Number(chapter), verse, text, createdAt: serverTimestamp() }).catch(() => {
        setHighlights((prev) => {
          const rollback = new Set(prev);
          rollback.delete(id);
          return rollback;
        });
        showToast({ kind: 'error', text: `Couldn\u2019t save ${label}. Please try again.` });
      });
    }
  }, [user, highlights, savedOnce, showToast]);

  const openBook = (book) => {
    setSelectedBook(book);
    setSelectedChapter(null);
    setView('chapters');
  };

  const openChapter = (chapter, verse) => {
    setSelectedChapter(chapter);
    setJumpVerse(verse || null);
    setView('reading');
  };

  const runSearch = (e) => {
    e.preventDefault();
    if (!bible || !query.trim()) return;
    const ref = parseReference(query, books);
    if (ref) {
      setSelectedBook(ref.book);
      if (ref.chapter) {
        openChapter(ref.chapter, ref.verse);
      } else {
        setSelectedChapter(null);
        setView('chapters');
      }
      setSearchResults(null);
      return;
    }
    const term = query.trim().toLowerCase();
    const results = [];
    for (const book of books) {
      const chapters = bible[book];
      for (const chapter of Object.keys(chapters)) {
        const verses = chapters[chapter];
        for (const verse of Object.keys(verses)) {
          const text = verses[verse];
          if (text.toLowerCase().includes(term)) {
            results.push({ book, chapter, verse, text });
            if (results.length >= 200) break;
          }
        }
        if (results.length >= 200) break;
      }
      if (results.length >= 200) break;
    }
    setSearchResults(results);
    setView('search');
  };

  const chapterList = selectedBook && bible ? Object.keys(bible[selectedBook]).map(Number).sort((a, b) => a - b) : [];
  const verseEntries = selectedBook && selectedChapter && bible
    ? Object.keys(bible[selectedBook][selectedChapter]).map(Number).sort((a, b) => a - b)
    : [];

  if (loadError) {
    return (
      <div>
        <header><div className="header-content"><div className="logo">HopeVerse<span className="hv-365">365</span></div></div></header>
        <div className="container"><div className="card">Could not load the Bible text. Please try again later.</div></div>
      </div>
    );
  }

  return (
    <div>
      <header>
        <div className="header-content">
          <div className="logo">HopeVerse<span className="hv-365">365</span></div>
          <nav>
            <a href="#" onClick={() => navigate('/dashboard')}>Dashboard</a>
          </nav>
        </div>
      </header>
      <div className="container">
        <div className="card">
          <form className="bible-search" onSubmit={runSearch}>
            <input
              type="text"
              placeholder="Search a word, or jump to a verse like John 3:16"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          {!bible && <p className="bible-loading">Loading the Bible...</p>}

          {bible && view === 'books' && (
            <div>
              <h3 className="bible-section-heading">Old Testament</h3>
              <div className="bible-book-grid">
                {books.slice(0, OT_COUNT).map((b) => (
                  <button key={b} className="bible-book-btn" onClick={() => openBook(b)}>{b}</button>
                ))}
              </div>
              <h3 className="bible-section-heading">New Testament</h3>
              <div className="bible-book-grid">
                {books.slice(OT_COUNT).map((b) => (
                  <button key={b} className="bible-book-btn" onClick={() => openBook(b)}>{b}</button>
                ))}
              </div>
            </div>
          )}

          {bible && view === 'chapters' && selectedBook && (
            <div>
              <button className="bible-back" onClick={() => setView('books')}>&larr; All Books</button>
              <h3 className="bible-section-heading">{selectedBook}</h3>
              <div className="bible-chapter-grid">
                {chapterList.map((c) => (
                  <button key={c} className="bible-chapter-btn" onClick={() => openChapter(String(c))}>{c}</button>
                ))}
              </div>
            </div>
          )}

          {bible && view === 'reading' && selectedBook && selectedChapter && (
            <div>
              <button className="bible-back" onClick={() => setView('chapters')}>&larr; {selectedBook}</button>
              <h3 className="bible-section-heading">{selectedBook} {selectedChapter}</h3>
              {user && (
                <p className={`bible-save-hint ${savedOnce ? 'quiet' : ''}`}>
                  <span className="bible-save-hint-heart" aria-hidden="true">&#9825;</span>
                  <span>Tap a verse to save it to your <a onClick={() => navigate('/saved')}>Saved Verses</a>. Tap again to remove it.</span>
                </p>
              )}
              <div className="bible-verses">
                {verseEntries.map((v) => {
                  const verseNum = String(v);
                  const text = bible[selectedBook][selectedChapter][verseNum];
                  const id = safeId(selectedBook, selectedChapter, verseNum);
                  const isHighlighted = highlights.has(id);
                  return (
                    <p
                      key={verseNum}
                      className={`bible-verse ${isHighlighted ? 'highlighted' : ''} ${jumpVerse === verseNum ? 'jump-target' : ''}`}
                      onClick={() => toggleHighlight(selectedBook, selectedChapter, verseNum, text)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleHighlight(selectedBook, selectedChapter, verseNum, text); } }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isHighlighted}
                      aria-label={`${displayRef(selectedBook, selectedChapter, verseNum)}${isHighlighted ? ', saved' : ''}`}
                    >
                      {isHighlighted && <span className="bible-verse-saved" aria-hidden="true">&#9829;</span>}
                      <span className="bible-verse-num">{verseNum}</span> {text}
                    </p>
                  );
                })}
              </div>
              <div className="bible-chapter-nav">
                {Number(selectedChapter) > 1 && (
                  <button onClick={() => openChapter(String(Number(selectedChapter) - 1))}>&larr; Previous Chapter</button>
                )}
                {Number(selectedChapter) < chapterList.length && (
                  <button onClick={() => openChapter(String(Number(selectedChapter) + 1))}>Next Chapter &rarr;</button>
                )}
              </div>
              {!user && <p className="bible-signin-note">Sign in to save highlights permanently.</p>}
              <div className="bible-toast-region" aria-live="polite">
                {toast && (
                  <div key={toast.key} className={`bible-toast ${toast.kind}`}>
                    {toast.kind === 'saved' && <span className="bible-toast-heart" aria-hidden="true">&#9829;</span>}
                    <span>{toast.text}</span>
                    {toast.kind === 'saved' && <a onClick={() => navigate('/saved')}>View saved</a>}
                  </div>
                )}
              </div>
            </div>
          )}

          {bible && view === 'search' && searchResults && (
            <div>
              <button className="bible-back" onClick={() => setView('books')}>&larr; All Books</button>
              <h3 className="bible-section-heading">{searchResults.length} result{searchResults.length === 1 ? '' : 's'} for &ldquo;{query}&rdquo;</h3>
              {searchResults.length === 0 && <p>No verses found. Try a different word.</p>}
              <div className="bible-search-results">
                {searchResults.map((r) => (
                  <div
                    key={`${r.book}-${r.chapter}-${r.verse}`}
                    className="bible-search-result"
                    onClick={() => { setSelectedBook(r.book); openChapter(r.chapter, r.verse); }}
                  >
                    <span className="bible-search-ref">{r.book} {r.chapter}:{r.verse}</span>
                    <span className="bible-search-snippet">{r.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Bible;

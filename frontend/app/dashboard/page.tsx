"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getMovies, getReviews, createReview, updateReview, searchMovies, deleteReview } from "@/lib/api";
import Link from "next/link";
import dynamic from "next/dynamic";

const UnicornScene = dynamic(() => import("unicornstudio-react"), { ssr: false });

const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

async function fetchTMDB(url: string) {
  const res = await fetch(url);
  const data = await res.json();
  return data.results || [];
}

async function fetchMovieDetails(id: number) {
  const [details, videos, images] = await Promise.all([
    fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}`).then(r => r.json()),
    fetch(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=${TMDB_KEY}`).then(r => r.json()),
    fetch(`https://api.themoviedb.org/3/movie/${id}/images?api_key=${TMDB_KEY}`).then(r => r.json()),
  ]);
  return { details, videos: videos.results || [], images: images.backdrops || [] };
}

async function fetchTVDetails(id: number) {
  const [details, videos] = await Promise.all([
    fetch(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_KEY}`).then(r => r.json()),
    fetch(`https://api.themoviedb.org/3/tv/${id}/videos?api_key=${TMDB_KEY}`).then(r => r.json()),
  ]);
  return { details, videos: videos.results || [], images: [] };
}

export default function DashboardPage() {
  const router = useRouter();
  const [showLoader, setShowLoader] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [movies, setMovies] = useState<any[]>([]);
  const [rows, setRows] = useState<{ title: string; items: any[]; isTV?: boolean }[]>([]);
  const [heroMovie, setHeroMovie] = useState<any>(null);
  const [movieName, setMovieName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [selectedPoster, setSelectedPoster] = useState<string | null>(null);
  const [userStars, setUserStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"trailer" | "photos">("trailer");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState("");

  const fetchData = async () => {
    try {
      const [moviesRes, reviewsRes] = await Promise.all([getMovies(), getReviews()]);
      setMovies(moviesRes.data);
      setReviews(reviewsRes.data);
    } catch { router.push("/login"); }
  };

  const fetchAllRows = async () => {
    const [trending, series, hollywood, bollywood, southIndian, korean, japanese, arabic] =
      await Promise.all([
        fetchTMDB(`https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_KEY}`),
        fetchTMDB(`https://api.themoviedb.org/3/trending/tv/week?api_key=${TMDB_KEY}`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=en&sort_by=popularity.desc`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=hi&sort_by=popularity.desc`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=te&sort_by=popularity.desc`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=ko&sort_by=popularity.desc`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=ja&sort_by=popularity.desc`),
        fetchTMDB(`https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_original_language=ar&sort_by=popularity.desc`),
      ]);
    if (trending.length > 0) setHeroMovie(trending[0]);
    setRows([
      { title: "🔥 Trending This Week", items: trending },
      { title: "📺 Popular Series", items: series, isTV: true },
      { title: "🎬 Hollywood", items: hollywood },
      { title: "🇮🇳 Bollywood", items: bollywood },
      { title: "🎭 South Indian", items: southIndian },
      { title: "🇰🇷 Korean", items: korean },
      { title: "🇯🇵 Japanese / Anime", items: japanese },
      { title: "🌍 Arabic Cinema", items: arabic },
    ]);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    setUsername(localStorage.getItem("username") || "");
    const justLoggedIn = sessionStorage.getItem("justLoggedIn");
    if (justLoggedIn) {
      setShowLoader(true);
      sessionStorage.removeItem("justLoggedIn");
      setTimeout(() => setShowLoader(false), 5000);
    }
    fetchData();
    fetchAllRows();
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node))
        setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (success) { const t = setTimeout(() => setSuccess(""), 3000); return () => clearTimeout(t); }
  }, [success]);

  const openDetailModal = async (item: any, isTV = false) => {
    setShowDetailModal(true);
    setDetailLoading(true);
    setDetailData(null);
    setActiveTab("trailer");
    try {
      const data = isTV ? await fetchTVDetails(item.id) : await fetchMovieDetails(item.id);
      setDetailData({ ...data, isTV, originalItem: item });
    } catch {}
    finally { setDetailLoading(false); }
  };

  const openReviewModal = (item: any) => {
    setMovieName(item.title || item.name || detailData?.details?.title || detailData?.details?.name);
    setSelectedPoster(item.poster_path ? `https://image.tmdb.org/t/p/w200${item.poster_path}` : null);
    setUserStars(0);
    setShowDetailModal(false);
    setShowModal(true);
  };

  const handleMovieSearch = async (value: string) => {
    setMovieName(value);
    setSelectedPoster(null);
    if (value.length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    const results = await searchMovies(value);
    setSuggestions(results.slice(0, 6));
    setShowSuggestions(true);
  };

  const handleSelectFromSearch = (movie: any) => {
    setShowSuggestions(false);
    setSuggestions([]);
    setMovieName("");
    openDetailModal(movie, false);
  };

  const handleSubmit = async () => {
    if (!movieName || !reviewText) { setError("Please fill all fields"); return; }
    setLoading(true); setError("");
    try {
      await createReview(movieName, reviewText);
      setMovieName(""); setReviewText(""); setSelectedPoster(null); setUserStars(0);
      setSuccess("Review submitted! AI rating generated ✨");
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to submit");
    } finally { setLoading(false); }
  };

  const handleEdit = async (id: number) => {
    setLoading(true);
    try {
      await updateReview(id, editText);
      setEditId(null); setEditText("");
      setSuccess("Review updated!");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update");
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await deleteReview(id);
      setSuccess("Review deleted!");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    router.push("/login");
  };

  const trailer = detailData?.videos?.find((v: any) => v.type === "Trailer" && v.site === "YouTube")
    || detailData?.videos?.[0];

  const myReviews = reviews.filter(r => r.user.username === username);

  // ── Loading Screen ──────────────────────────────────────────────
  if (showLoader) {
    return (
      <div style={{ position: "fixed", inset: 0, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden" }}>
          <UnicornScene
            projectId="sgbCcrqroGwLwdDFEAzM"
            width="100%"
            height="100%"
            scale={1}
            dpi={1.5}
            sdkUrl="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@2.1.11/dist/unicornStudio.umd.js"
          />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.15)", zIndex: 1 }} />
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "24px" }}>
          <div style={{ width: "300px", height: "3px", background: "rgba(255,255,255,0.15)", borderRadius: "99px", margin: "0 auto", overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: "99px", background: "linear-gradient(90deg, #ff6a00, #ffaa00)", animation: "loading 5s linear forwards" }} />
          </div>
        </div>
        <style>{`@keyframes loading { from { width: 0% } to { width: 100% } }`}</style>
      </div>
    );
  }

  // ── Main Dashboard ───────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-black text-white">

      {/* Navbar */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(to bottom, rgba(0,0,0,0.95), transparent)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <h1 style={{ fontSize: "22px", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #ff6a00, #ffaa00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            CINERATE
          </h1>
          <div style={{ display: "flex", gap: "24px", fontSize: "14px" }}>
            <span style={{ color: "#fff", fontWeight: 600 }}>Home</span>
            <Link href="/chatbot" style={{ color: "#9ca3af", textDecoration: "none" }}> AI Chat</Link>
            <Link href="/history" style={{ color: "#9ca3af", textDecoration: "none" }}>🎭 My Reviews</Link>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* Search Bar */}
          <div ref={searchRef} style={{ position: "relative" }}>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "14px", zIndex: 1, pointerEvents: "none" }}></span>
              <input
                type="text"
                value={movieName}
                onChange={(e) => handleMovieSearch(e.target.value)}
                placeholder="Search any movie..."
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,106,0,0.35)",
                  borderRadius: "99px",
                  padding: "10px 20px 10px 40px",
                  color: "#fff",
                  fontSize: "13px",
                  outline: "none",
                  width: "260px",
                  boxShadow: "0 0 20px rgba(255,106,0,0.1)",
                  backdropFilter: "blur(10px)"
                }}
                autoComplete="off"
              />
            </div>
            {showSuggestions && suggestions.length > 0 && (
              <div style={{ position: "absolute", top: "100%", marginTop: "8px", width: "320px", background: "rgba(10,10,10,0.97)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", overflow: "hidden", zIndex: 50, boxShadow: "0 20px 40px rgba(0,0,0,0.8)" }}>
                {suggestions.map((movie) => (
                  <div key={movie.id} onClick={() => handleSelectFromSearch(movie)}
                    style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,106,0,0.08)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    {movie.poster_path
                      ? <img src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} alt={movie.title} style={{ width: "40px", height: "56px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }} />
                      : <div style={{ width: "40px", height: "56px", borderRadius: "8px", background: "#1f2937", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "18px" }}>🎬</div>
                    }
                    <div>
                      <p style={{ color: "#fff", fontSize: "13px", fontWeight: 600, margin: "0 0 3px 0" }}>{movie.title}</p>
                      <p style={{ color: "#6b7280", fontSize: "11px", margin: 0 }}>
                        {movie.release_date?.split("-")[0]}
                        {movie.vote_average ? ` • ⭐ ${movie.vote_average.toFixed(1)}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <span style={{ color: "#6b7280", fontSize: "14px" }}>👤 {username}</span>
          <button onClick={handleLogout}
            style={{ fontSize: "12px", color: "#6b7280", border: "1px solid rgba(255,255,255,0.1)", background: "none", padding: "6px 14px", borderRadius: "8px", cursor: "pointer" }}>
            Logout
          </button>
        </div>
      </nav>

      {/* Hero */}
      {heroMovie && (
        <div style={{ position: "relative", height: "90vh", overflow: "hidden" }}>
          <img src={`https://image.tmdb.org/t/p/original${heroMovie.backdrop_path}`} alt={heroMovie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(0,0,0,0.9), rgba(0,0,0,0.2), transparent)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, #000, transparent 60%)" }} />
          <div style={{ position: "absolute", bottom: "140px", left: "48px", maxWidth: "560px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, padding: "4px 10px", borderRadius: "6px", color: "#fff", background: "linear-gradient(135deg, #ff6a00, #ff2d00)" }}>TRENDING #1</span>
              <span style={{ color: "#9ca3af", fontSize: "12px" }}>{heroMovie.release_date?.split("-")[0]}</span>
              {heroMovie.vote_average > 0 && <span style={{ color: "#facc15", fontSize: "12px" }}>⭐ {heroMovie.vote_average.toFixed(1)}</span>}
            </div>
            <h2 style={{ fontSize: "56px", fontWeight: 900, margin: "0 0 12px 0", lineHeight: 1.1, color: "#fff" }}>{heroMovie.title}</h2>
            <p style={{ color: "#d1d5db", fontSize: "14px", margin: "0 0 28px 0", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{heroMovie.overview}</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => openDetailModal(heroMovie)}
                style={{ padding: "12px 28px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: "pointer", boxShadow: "0 0 30px rgba(255,106,0,0.4)" }}>
                🎬 View Details
              </button>
              <Link href="/chatbot"
                style={{ padding: "12px 28px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: "14px", fontWeight: 700, textDecoration: "none", backdropFilter: "blur(10px)", display: "flex", alignItems: "center" }}>
                 Ask AI
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div style={{ padding: "0 32px 64px", marginTop: "-80px", position: "relative", zIndex: 10 }}>

        {/* Movie Rows */}
        {rows.map((row) => (
          row.items.length > 0 && (
            <div key={row.title} style={{ marginBottom: "40px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 16px 0", color: "#fff" }}>{row.title}</h3>
              <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "12px", scrollbarWidth: "none" }}>
                {row.items.map((item: any) => (
                  <div key={item.id} onClick={() => openDetailModal(item, row.isTV)}
                    style={{ flexShrink: 0, width: "144px", cursor: "pointer" }}>
                    <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden" }}
                      onMouseEnter={e => {
                        const img = e.currentTarget.querySelector("img") as HTMLImageElement;
                        const overlay = e.currentTarget.querySelector(".overlay") as HTMLElement;
                        if (img) img.style.transform = "scale(1.05)";
                        if (overlay) overlay.style.opacity = "1";
                      }}
                      onMouseLeave={e => {
                        const img = e.currentTarget.querySelector("img") as HTMLImageElement;
                        const overlay = e.currentTarget.querySelector(".overlay") as HTMLElement;
                        if (img) img.style.transform = "scale(1)";
                        if (overlay) overlay.style.opacity = "0";
                      }}>
                      {item.poster_path
                        ? <img src={`https://image.tmdb.org/t/p/w300${item.poster_path}`} alt={item.title || item.name} style={{ width: "144px", height: "208px", objectFit: "cover", transition: "transform 0.3s", display: "block" }} />
                        : <div style={{ width: "144px", height: "208px", background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px" }}>🎬</div>
                      }
                      <div className="overlay" style={{ position: "absolute", inset: 0, opacity: 0, transition: "opacity 0.3s", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", padding: "12px", background: "linear-gradient(to top, rgba(255,106,0,0.9), transparent)" }}>
                        <p style={{ color: "#fff", fontSize: "11px", fontWeight: 700, textAlign: "center", margin: "0 0 4px 0" }}>{item.title || item.name}</p>
                        <p style={{ color: "#fed7aa", fontSize: "10px", margin: 0 }}>🎬 View</p>
                      </div>
                    </div>
                    <p style={{ color: "#6b7280", fontSize: "11px", marginTop: "8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.title || item.name}</p>
                    {item.vote_average > 0 && <p style={{ color: "#eab308", fontSize: "11px", margin: "2px 0 0" }}>⭐ {item.vote_average.toFixed(1)}</p>}
                  </div>
                ))}
              </div>
            </div>
          )
        ))}

        {/* Reviewed on CineRate */}
        {movies.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 16px 0" }}>⭐ Reviewed on CineRate</h3>
            <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "12px", scrollbarWidth: "none" }}>
              {movies.map((movie) => (
                <div key={movie.id} style={{ flexShrink: 0, width: "144px" }}>
                  <div style={{ width: "144px", height: "208px", borderRadius: "12px", border: "1px solid rgba(255,106,0,0.2)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px", textAlign: "center", background: "linear-gradient(135deg, rgba(255,106,0,0.08), rgba(0,0,0,0.8))" }}>
                    <span style={{ fontSize: "36px", marginBottom: "8px" }}>🎬</span>
                    <p style={{ color: "#fff", fontSize: "11px", fontWeight: 600, margin: "0 0 4px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>{movie.movie_name}</p>
                    <p style={{ color: "#6b7280", fontSize: "10px", margin: 0 }}>{movie.number_of_reviews} review(s)</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Reviews */}
        {reviews.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 16px 0" }}>📝 All Reviews</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
              {reviews.slice(0, 6).map((review) => (
                <div key={review.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <div>
                      <p style={{ color: "#fff", fontSize: "14px", fontWeight: 600, margin: "0 0 2px 0" }}>{review.movie.movie_name}</p>
                      <p style={{ color: "#6b7280", fontSize: "12px", margin: 0 }}>by {review.user.username}</p>
                    </div>
                    <span style={{ background: "rgba(255,106,0,0.15)", color: "#ffaa00", fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "99px" }}>⭐ {review.rating}/10</span>
                  </div>
                  <p style={{ color: "#9ca3af", fontSize: "13px", lineHeight: 1.5, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{review.review_text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Review History */}
        {myReviews.length > 0 && (
          <div style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: 700, margin: 0 }}>🎭 My Review History</h3>
              <Link href="/history" style={{ color: "#ff6a00", fontSize: "13px", textDecoration: "none", fontWeight: 600 }}>View All →</Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
              {myReviews.slice(0, 3).map((review) => (
                <div key={review.id} style={{ background: "linear-gradient(135deg, rgba(255,106,0,0.08), rgba(0,0,0,0.7))", border: "1px solid rgba(255,106,0,0.2)", borderRadius: "16px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <div>
                      <p style={{ color: "#fff", fontSize: "14px", fontWeight: 700, margin: "0 0 2px 0" }}>{review.movie.movie_name}</p>
                      <p style={{ color: "#6b7280", fontSize: "11px", margin: 0 }}>Your review</p>
                    </div>
                    <span style={{ background: "rgba(255,106,0,0.2)", color: "#ffaa00", fontSize: "13px", fontWeight: 900, padding: "4px 10px", borderRadius: "99px" }}>⭐ {review.rating}/10</span>
                  </div>
                  <p style={{ color: "#d1d5db", fontSize: "13px", lineHeight: 1.5, margin: "0 0 12px 0", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{review.review_text}</p>
                  {editId === review.id ? (
                    <div>
                      <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={3}
                        style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,106,0,0.3)", borderRadius: "10px", padding: "10px 12px", color: "#fff", fontSize: "13px", resize: "none", outline: "none", boxSizing: "border-box", marginBottom: "8px" }} />
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => handleEdit(review.id)}
                          style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>Save</button>
                        <button onClick={() => setEditId(null)}
                          style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#9ca3af", fontSize: "13px", cursor: "pointer" }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => { setEditId(review.id); setEditText(review.review_text); }}
                        style={{ flex: 1, padding: "7px", borderRadius: "8px", border: "1px solid rgba(255,106,0,0.3)", background: "rgba(255,106,0,0.1)", color: "#ff6a00", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                        ✏️ Edit
                      </button>
                      <button onClick={() => handleDelete(review.id)}
                        style={{ flex: 1, padding: "7px", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.08)", color: "#f87171", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}>
                        🗑️ Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Movie Detail Modal ─────────────────────────────────────── */}
      {showDetailModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.92)", overflowY: "auto" }}>
          <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
            <div style={{ background: "#050810", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "24px", width: "100%", maxWidth: "720px", overflow: "hidden", position: "relative" }}>

              <button onClick={() => setShowDetailModal(false)}
                style={{ position: "absolute", top: "16px", right: "16px", zIndex: 20, width: "40px", height: "40px", background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "50%", color: "#fff", fontSize: "22px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(10px)" }}>×</button>

              {detailLoading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "384px" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[0,1,2].map((i) => (
                      <div key={i} className="animate-bounce" style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ff6a00", animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              ) : detailData && (
                <>
                  <div style={{ position: "relative", height: "260px", overflow: "hidden" }}>
                    {detailData.details.backdrop_path
                      ? <img src={`https://image.tmdb.org/t/p/w780${detailData.details.backdrop_path}`} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <div style={{ width: "100%", height: "100%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "60px" }}>🎬</div>
                    }
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, #050810, rgba(5,8,16,0.4), transparent)" }} />
                  </div>

                  <div style={{ padding: "0 24px 24px", marginTop: "-64px", position: "relative" }}>
                    <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
                      {detailData.details.poster_path && (
                        <img src={`https://image.tmdb.org/t/p/w200${detailData.details.poster_path}`} alt=""
                          style={{ width: "96px", height: "144px", borderRadius: "12px", objectFit: "cover", flexShrink: 0, boxShadow: "0 20px 40px rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)" }} />
                      )}
                      <div style={{ flex: 1, paddingTop: "56px" }}>
                        <h2 style={{ color: "#fff", fontSize: "22px", fontWeight: 900, margin: "0 0 8px 0" }}>
                          {detailData.details.title || detailData.details.name}
                        </h2>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "8px" }}>
                          {detailData.details.release_date && <span style={{ color: "#9ca3af", fontSize: "12px" }}>{detailData.details.release_date.split("-")[0]}</span>}
                          {detailData.details.runtime && <span style={{ color: "#9ca3af", fontSize: "12px" }}>⏱ {detailData.details.runtime} min</span>}
                          {detailData.details.vote_average > 0 && <span style={{ color: "#facc15", fontSize: "12px", fontWeight: 700 }}>⭐ {detailData.details.vote_average.toFixed(1)}/10</span>}
                          {detailData.details.vote_count > 0 && <span style={{ color: "#6b7280", fontSize: "12px" }}>{detailData.details.vote_count.toLocaleString()} votes</span>}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                          {detailData.details.genres?.map((g: any) => (
                            <span key={g.id} style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "99px", border: "1px solid rgba(255,106,0,0.3)", color: "#fb923c" }}>{g.name}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <p style={{ color: "#9ca3af", fontSize: "14px", lineHeight: 1.6, marginBottom: "20px" }}>{detailData.details.overview}</p>

                    <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                      {["trailer", "photos"].map((tab) => (
                        <button key={tab} onClick={() => setActiveTab(tab as any)}
                          style={{ padding: "8px 16px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, cursor: "pointer", border: "none", background: activeTab === tab ? "linear-gradient(135deg, #ff6a00, #ff2d00)" : "rgba(255,255,255,0.05)", color: activeTab === tab ? "#fff" : "#6b7280" }}>
                          {tab === "trailer" ? "🎬 Trailer" : "📸 Photos"}
                        </button>
                      ))}
                    </div>

                    {activeTab === "trailer" && (
                      trailer ? (
                        <div style={{ borderRadius: "16px", overflow: "hidden", marginBottom: "20px", aspectRatio: "16/9" }}>
                          <iframe src={`https://www.youtube.com/embed/${trailer.key}?autoplay=0&rel=0`} style={{ width: "100%", height: "100%", border: "none" }} allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                        </div>
                      ) : (
                        <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.03)", height: "180px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "20px" }}>
                          <p style={{ color: "#6b7280", fontSize: "14px" }}>No trailer available</p>
                        </div>
                      )
                    )}

                    {activeTab === "photos" && (
                      <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "12px", marginBottom: "20px", scrollbarWidth: "none" }}>
                        {detailData.images.slice(0, 10).length > 0
                          ? detailData.images.slice(0, 10).map((img: any, i: number) => (
                            <img key={i} src={`https://image.tmdb.org/t/p/w500${img.file_path}`} alt="" style={{ height: "160px", width: "auto", borderRadius: "12px", objectFit: "cover", flexShrink: 0, border: "1px solid rgba(255,255,255,0.08)" }} />
                          ))
                          : <p style={{ color: "#6b7280", fontSize: "14px" }}>No photos available</p>
                        }
                      </div>
                    )}

                    <button onClick={() => openReviewModal(detailData.details)}
                      style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: "pointer", boxShadow: "0 0 25px rgba(255,106,0,0.3)" }}>
                      ✍️ Write a Review
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Review Modal ───────────────────────────────────────────── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ background: "rgba(10,10,15,0.98)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "24px", padding: "28px", width: "100%", maxWidth: "500px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ color: "#fff", fontSize: "20px", fontWeight: 700, margin: 0 }}>✍️ Write a Review</h3>
              <button onClick={() => { setShowModal(false); setError(""); }} style={{ background: "none", border: "none", color: "#6b7280", fontSize: "24px", cursor: "pointer" }}>×</button>
            </div>

            {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "12px 16px", borderRadius: "12px", marginBottom: "16px", fontSize: "14px" }}>⚠️ {error}</div>}

            <div style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
              {selectedPoster && <img src={selectedPoster} alt="poster" style={{ width: "80px", height: "112px", borderRadius: "12px", objectFit: "cover", flexShrink: 0 }} />}
              <div style={{ flex: 1 }}>
                <p style={{ color: "#fff", fontWeight: 700, fontSize: "18px", margin: "0 0 4px 0" }}>{movieName}</p>
                <p style={{ color: "#6b7280", fontSize: "13px", margin: "0 0 12px 0" }}>AI will auto-generate your rating ✨</p>
                <p style={{ color: "#9ca3af", fontSize: "12px", margin: "0 0 6px 0" }}>Your Rating:</p>
                <div style={{ display: "flex", gap: "3px" }}>
                  {[1,2,3,4,5,6,7,8,9,10].map((star) => (
                    <button key={star} onMouseEnter={() => setHoverStars(star)} onMouseLeave={() => setHoverStars(0)} onClick={() => setUserStars(star)}
                      style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", padding: 0 }}>
                      <span style={{ color: star <= (hoverStars || userStars) ? "#ffaa00" : "#1f2937" }}>★</span>
                    </button>
                  ))}
                </div>
                {userStars > 0 && (
                  <p style={{ color: "#ffaa00", fontSize: "12px", marginTop: "6px" }}>
                    {userStars}/10 — {userStars <= 2 ? "Terrible 😞" : userStars <= 4 ? "Poor 😕" : userStars <= 6 ? "Average 😐" : userStars <= 8 ? "Good 😊" : "Excellent! 🔥"}
                  </p>
                )}
              </div>
            </div>

            <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your thoughts about this movie..." rows={4}
              style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", padding: "12px 16px", color: "#fff", fontSize: "14px", resize: "none", outline: "none", boxSizing: "border-box", marginBottom: "20px" }} />

            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={handleSubmit} disabled={loading}
                style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Submitting..." : "Submit Review →"}
              </button>
              <button onClick={() => { setShowModal(false); setError(""); }}
                style={{ padding: "14px 24px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#9ca3af", fontSize: "14px", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 50, padding: "12px 24px", borderRadius: "16px", color: "#fff", fontSize: "14px", fontWeight: 600, background: "linear-gradient(135deg, #ff6a00, #ff2d00)", boxShadow: "0 0 30px rgba(255,106,0,0.4)" }}>
          {success}
        </div>
      )}

      {/* Global Error Toast */}
      {error && !showModal && (
        <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 50, padding: "12px 24px", borderRadius: "16px", color: "#fff", fontSize: "14px", fontWeight: 600, background: "linear-gradient(135deg, #ef4444, #b91c1c)", boxShadow: "0 0 30px rgba(239,68,68,0.4)" }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
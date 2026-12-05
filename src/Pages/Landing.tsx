import Navbar from "../Layout/Navbar";
import team from "../assets/teamwokr.jpg";
import bghero1 from "../assets/hero1.png";
import Footer from "../Layout/Footer";
import Faq from "../Layout/Faq";
import landingphoto from "../assets/landingphoto.png"
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, GraduationCap, Quote } from "lucide-react";

type Internship = {
  id: string;
  posisi: string;
  image_path: string;
  status_lowongan: string;
};

type Feedback = {
  id: number;
  nama: string;
  universitas: string;
  pesan: string;
  batch: number;
  posisi: string;
  tahun: number;
  image_path: string;
  created_at: string;
};

const Landing = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const [internships, setInternships] = useState<Internship[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Smooth fade animation
  const [displayIndex, setDisplayIndex] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);
  const FADE_MS = 450;

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/internships?search=${encodeURIComponent(search)}`);
    }
  };

  // helper url image
  const getFeedbackImageUrl = (path: string) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const baseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl}${normalizedPath}`;
  };

  const currentFeedback = useMemo(() => {
    if (feedbacks.length === 0) return null;
    return feedbacks[displayIndex];
  }, [feedbacks, displayIndex]);

  useEffect(() => {
    // Fetch internships
    fetch(`${import.meta.env.VITE_API_BASE_URL}/lowongan-magang-api/get`)
      .then((res) => res.json())
      .then((data) => {
        setInternships(data.data);
      })
      .catch((error) => {
        console.error("Error fetching internships:", error);
      });

    // Fetch feedback
    fetch(`${import.meta.env.VITE_API_BASE_URL}/feedback-api/get`)
      .then((res) => res.json())
      .then((data) => {
        const arr = data.data as Feedback[];
        setFeedbacks(arr);
        setActiveIndex(0);
        setDisplayIndex(0);
        setFadeIn(true);
      })
      .catch((err) => console.error("Error fetching feedback:", err));
  }, []);

  // Auto slide target index
  useEffect(() => {
    if (feedbacks.length <= 1 || isPaused) return;

    const intervalId = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % feedbacks.length);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [feedbacks.length, isPaused]);

  const handlePrevFeedback = () => {
    if (feedbacks.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + feedbacks.length) % feedbacks.length);
  };

  const handleNextFeedback = () => {
    if (feedbacks.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % feedbacks.length);
  };

  // ✅ Animasi fade 2-phase: fade-out -> switch content -> fade-in
  useEffect(() => {
    if (feedbacks.length === 0) return;
    if (activeIndex === displayIndex) return;

    // 1) fade-out konten lama
    setFadeIn(false);

    // 2) setelah fade-out selesai, ganti konten, lalu fade-in
    const t = setTimeout(() => {
      setDisplayIndex(activeIndex);

      // next frame biar browser apply dom update
      requestAnimationFrame(() => {
        setFadeIn(true);
      });
    }, FADE_MS);

    return () => clearTimeout(t);
  }, [activeIndex, displayIndex, feedbacks.length]);

  // preload gambar slide berikutnya biar next slide lebih cepat
  useEffect(() => {
    if (feedbacks.length === 0) return;

    const next = feedbacks[(activeIndex + 1) % feedbacks.length];
    const nextUrl = getFeedbackImageUrl(next.image_path);
    if (!nextUrl) return;

    const img = new Image();
    img.decoding = "async";
    img.src = nextUrl;
  }, [activeIndex, feedbacks]);

  return (
    <div className="body-landing bg-[#F8F9FA] min-h-screen">
      <div className="navbar-section py-[20px]">
        <Navbar />
      </div>

      {/* Hero Section */}
      <div
        className="hero-section relative flex flex-col items-start justify-center h-[350px] mx-5 sm:mx-8 lg:mx-[20px] mt-[20px] rounded-2xl overflow-hidden p-5 sm:p-[30px] text-white"
        style={{
          backgroundImage: `url(${bghero1})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black opacity-40 z-0"></div>

        <div className="relative z-10 w-full">
          <h2 className="font-bold text-3xl sm:text-4xl lg:text-[40px] text-white">
            Tingkatkan keahlian, perluas kesempatan
          </h2>
          <h2 className="font-semibold text-base sm:text-lg lg:text-[20px] text-white mt-2">
            Asah keterampilanmu dan jadilah mahasiswa yang siap bersaing di dunia
            industri
          </h2>

          <div className="search-section bg-white p-[15px] rounded-xl shadow-md w-full max-w-lg mt-[40px] text-black">
            <form onSubmit={handleSearch} className="flex items-center gap-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari program magang atau pelatihan..."
                className="flex-1 outline-none text-[16px] px-3 py-2"
              />
              <svg
                className="w-7 h-7 text-red-700 cursor-pointer"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                onClick={() => {
                  if (search.trim())
                    navigate(`/internships?search=${encodeURIComponent(search)}`);
                }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11A6 6 0 1 0 5 11a6 6 0 0 0 12 0z"
                />
              </svg>
            </form>
          </div>
        </div>
      </div>

      {/* Hero 2 Section */}
      <div className="hero2-section flex flex-col lg:flex-row items-center mx-5 sm:mx-[20px] mt-[50px] rounded-2xl justify-between overflow-hidden relative">
        <div className="text-section w-full lg:w-[700px] z-10 px-5 sm:px-[30px] py-6 sm:py-[40px]">
          <h2 className="font-bold text-2xl sm:text-[32px] mb-4">
            Life at Humic Engineering
          </h2>
          <p className="font-medium text-base sm:text-[16px]">
            Raih pengalaman internship yang bernilai dengan berkontribusi langsung
            dalam pengembangan solusi teknologi kami. Kembangkan kompetensi Anda
            melalui keterlibatan nyata dalam proyek IT serta bimbingan langsung
            dari para expert di bidang Software engineering dan IoT.
          </p>
        </div>

        <div className="image-section w-full lg:w-[70rem] h-[300px] lg:h-full relative mt-5 lg:mt-0">
          <img src={team} alt="Team" className="w-full h-full object-cover" />
          <div className="absolute left-0 top-0 w-full h-full lg:bg-gradient-to-r from-[#F8F9FA] via-white/60 to-transparent "></div>
        </div>
      </div>

      {/* Hero 3 Section */}
      {feedbacks.length > 0 && currentFeedback && (
        <section
          className="mx-5 sm:mx-8 lg:mx-16 mt-16 py-8 sm:py-12"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* LEFT: image */}
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <div
                className={`relative w-full max-w-[360px] aspect-[4/4.4] rounded-2xl overflow-hidden shadow-md ring-1 ring-slate-200/80 bg-slate-200
                            transition-opacity duration-[450ms] ease-in-out ${
                              fadeIn ? "opacity-100" : "opacity-0"
                            }`}
              >
                <img
                  key={currentFeedback.id}
                  src={
                    getFeedbackImageUrl(currentFeedback.image_path) ||
                    landingphoto
                  }
                  alt={currentFeedback.nama || "Humic Internship"}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== landingphoto) {
                      img.src = landingphoto;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" />
              </div>
            </div>

            {/* RIGHT: text */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#C3423F] mb-2">
                  Testimoni Alumni
                </span>
                <h2 className="font-bold text-2xl sm:text-3xl lg:text-[34px] text-[#111827] leading-tight">
                  Kata mereka tentang Humic Engineering
                </h2>
              </div>

              <div
                className={`transition-opacity duration-[450ms] ease-in-out ${
                  fadeIn ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className="relative mt-6 mb-7 pl-5 border-l-4 border-[#C3423F]/80">
                  <Quote className="size-6 text-[#C3423F]/25 mb-2" />
                  <div
                    className="font-normal text-base sm:text-lg text-[#4B5563] leading-relaxed min-h-[72px]"
                    dangerouslySetInnerHTML={{
                      __html: currentFeedback.pesan,
                    }}
                  />
                </div>

                {/* Author Info */}
                <div className="pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-lg font-bold text-slate-900">
                      {currentFeedback.nama}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-[#C3423F] border border-red-200/70">
                        {currentFeedback.posisi}
                      </span>
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-white text-slate-700 border border-slate-200">
                        Humic Internship Batch {currentFeedback.batch}{" "}
                        {currentFeedback.tahun}
                      </span>
                    </div>
                    {currentFeedback.universitas && (
                      <p className="inline-flex items-center gap-1.5 text-sm text-slate-500 pt-0.5">
                        <GraduationCap className="size-4 text-slate-400 shrink-0" />
                        <span>{currentFeedback.universitas}</span>
                      </p>
                    )}
                  </div>

                  {/* Carousel Navigation */}
                  {feedbacks.length > 1 && (
                    <div className="flex items-center gap-3 self-start sm:self-end">
                      <div className="flex items-center gap-1.5 mr-1">
                        {feedbacks.map((item, idx) => (
                          <button
                            key={item.id ?? idx}
                            type="button"
                            aria-label={`Lihat testimoni ${idx + 1}`}
                            onClick={() => setActiveIndex(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === activeIndex
                                ? "w-6 bg-[#C3423F]"
                                : "w-2 bg-slate-300 hover:bg-slate-400"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Testimoni sebelumnya"
                          onClick={handlePrevFeedback}
                          className="size-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Testimoni berikutnya"
                          onClick={handleNextFeedback}
                          className="size-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="size-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Hero 4 Section */}
      <div className="hero4-section flex flex-col justify-center items-center mt-[50px]">
        <h2 className="font-bold text-2xl sm:text-[32px] text-center">
          Jelajahi posisi yang kamu inginkan
        </h2>

        <div className="card-container mt-[110px] flex flex-wrap items-center justify-center gap-10 sm:gap-[60px] xl:gap-[80px] mx-3 sm:mx-[10px]">
          {internships.map((intern) => {
            const isClosed = intern.status_lowongan === "ditutup";

            return (
              <div
                key={intern.id}
                className={`relative w-64 h-64 rounded-xl overflow-hidden shadow-lg transform transition duration-300 ${
                  isClosed
                    ? "cursor-not-allowed grayscale"
                    : "cursor-pointer hover:scale-105"
                }`}
                onClick={() => {
                  if (!isClosed) {
                    navigate(`/details/${intern.id}`);
                  }
                }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${import.meta.env.VITE_API_BASE_URL}${intern.image_path})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black opacity-60" />

                <div
                  className={`relative z-10 flex flex-col justify-end h-full p-4 ${
                    isClosed ? "text-gray-400" : "text-white"
                  }`}
                >
                  <div className="font-semibold text-[20px] leading-[30px]">
                    {intern.posisi}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hero 5 Section FaQ */}
      <div id="faq">
        <Faq />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Landing;

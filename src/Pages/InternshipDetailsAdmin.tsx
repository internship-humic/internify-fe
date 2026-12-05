import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MessageSquareQuote,
  Phone,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import NavbarAdmin from "../Layout/NavbarAdmin";
import SidebarAdmin from "../Layout/SidebarAdmin";

type Applicant = {
  id: number;
  nama_depan: string;
  nama_belakang: string;
  email: string;
  kontak: string;
  negara: string;
  universitas: string;
  jurusan: string;
  batch?: string | number;
  motivasi: string;
  relevant_skills: string;
  cv_path: string;
  portofolio_path: string;
  posisi: string;
  kelompok_peminatan?: string;
  status: string;
  created_at?: string;
};

const getToken = () =>
  document.cookie
    .split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

const buildAssetUrl = (path: string) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
};

const getStatusConfig = (status: string) => {
  const normalized = (status || "diproses").toLowerCase();
  if (normalized === "diterima") {
    return {
      label: "Diterima",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      description: "Lamaran ini telah disetujui dan pelamar diterima.",
      Icon: CheckCircle2,
    };
  }
  if (normalized === "ditolak") {
    return {
      label: "Ditolak",
      badgeClass: "bg-red-50 text-red-700 border-red-200",
      description: "Lamaran ini telah ditolak.",
      Icon: XCircle,
    };
  }
  return {
    label: "Diproses",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    description: "Lamaran sedang menunggu peninjauan dan keputusan admin.",
    Icon: Clock,
  };
};

const InternshipDetailsAdmin = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<
    "diterima" | "ditolak" | null
  >(null);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    const token = getToken();

    axios
      .get(
        `${import.meta.env.VITE_API_BASE_URL}/lamaran-magang-api/get/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((res) => {
        const raw =
          Array.isArray(res.data?.data) && res.data.data.length > 0
            ? res.data.data[0]
            : Array.isArray(res.data)
            ? res.data[0]
            : res.data?.data ?? res.data;

        if (!raw) {
          setError("Data lamaran tidak ditemukan.");
          return;
        }

        const mapped: Applicant = {
          id: raw.id,
          nama_depan: raw.mahasiswa?.nama_depan ?? raw.nama_depan ?? "",
          nama_belakang:
            raw.mahasiswa?.nama_belakang ?? raw.nama_belakang ?? "",
          email: raw.mahasiswa?.email ?? raw.email ?? "",
          kontak: raw.mahasiswa?.kontak ?? raw.kontak ?? "",
          negara: raw.mahasiswa?.negara ?? raw.negara ?? "",
          universitas: raw.mahasiswa?.universitas ?? raw.universitas ?? "",
          jurusan: raw.mahasiswa?.jurusan ?? raw.jurusan ?? "",
          batch: raw.mahasiswa?.batch ?? raw.batch ?? raw.batch_id ?? "",
          posisi: raw.lowongan_magang?.posisi ?? raw.posisi ?? "",
          kelompok_peminatan:
            raw.lowongan_magang?.kelompok_peminatan ??
            raw.kelompok_peminatan ??
            "",
          motivasi: raw.mahasiswa?.motivasi ?? raw.motivasi ?? "",
          relevant_skills:
            raw.mahasiswa?.relevant_skills ??
            raw.relevant_skills ??
            raw.relevant_skill ??
            "",
          cv_path: raw.cv_path ?? raw.mahasiswa?.cv_path ?? "",
          portofolio_path:
            raw.portofolio_path ?? raw.mahasiswa?.portofolio_path ?? "",
          status: raw.status ?? "diproses",
          created_at: raw.created_at ?? "",
        };

        setApplicant(mapped);
        setError(null);
      })
      .catch((err) => {
        console.error("Gagal fetch detail lamaran", err);
        setError("Gagal mengambil detail lamaran.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleStatusUpdate = (status: "diterima" | "ditolak") => {
    if (!id || updatingStatus) return;

    setUpdatingStatus(status);
    const token = getToken();

    axios
      .patch(
        `${import.meta.env.VITE_API_BASE_URL}/lamaran-magang-api/update/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then(() => {
        toast.success(
          `Status pelamar berhasil diubah menjadi ${
            status === "diterima" ? "Diterima" : "Ditolak"
          }`
        );
        setApplicant((prev) => (prev ? { ...prev, status } : prev));
        navigate("/internships-list");
      })
      .catch((err) => {
        console.error("Gagal update status", err);
        toast.error("Gagal mengubah status pelamar. Silakan coba lagi.");
      })
      .finally(() => {
        setUpdatingStatus(null);
      });
  };

  const fullName = applicant
    ? `${applicant.nama_depan} ${applicant.nama_belakang}`.trim() ||
      "Tanpa Nama"
    : "";

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const skills = (applicant?.relevant_skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const statusConfig = getStatusConfig(applicant?.status ?? "diproses");
  const StatusIcon = statusConfig.Icon;
  const cvUrl = buildAssetUrl(applicant?.cv_path ?? "");
  const portfolioUrl = buildAssetUrl(applicant?.portofolio_path ?? "");

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F8FAFC]">
      <NavbarAdmin />
      <div className="flex flex-1 flex-row">
        <SidebarAdmin />

        <main className="flex-1 min-w-0 p-6 md:p-10">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Top Navigation & Page Title */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => navigate("/internships-list")}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#2C5282] transition-colors mb-2 cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  Kembali ke Daftar Pelamar
                </button>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-slate-900">
                    Detail Pelamar
                  </h1>
                  {id && (
                    <span className="text-xs font-semibold text-slate-500 bg-slate-200/70 px-2.5 py-1 rounded-full">
                      ID #{id}
                    </span>
                  )}
                </div>
              </div>

              {!loading && !error && applicant && (
                <div
                  className={`inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full border text-sm font-semibold ${statusConfig.badgeClass}`}
                >
                  <StatusIcon className="size-4" />
                  <span>Status: {statusConfig.label}</span>
                </div>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="space-y-6 animate-pulse">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 h-32" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 h-72" />
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 h-72" />
                </div>
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="bg-white rounded-2xl border border-red-200 p-8 text-center shadow-sm">
                <XCircle className="size-10 text-red-500 mx-auto mb-3" />
                <h2 className="text-lg font-semibold text-slate-900 mb-1">
                  Terjadi Kesalahan
                </h2>
                <p className="text-slate-600 mb-5">{error}</p>
                <button
                  type="button"
                  onClick={() => navigate("/internships-list")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2C5282] hover:bg-[#1e3a5f] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  Kembali ke Daftar Pelamar
                </button>
              </div>
            )}

            {/* Main Content */}
            {!loading && !error && applicant && (
              <>
                {/* Profile Header Card */}
                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      <div className="size-16 shrink-0 rounded-2xl bg-[#2C5282] text-white flex items-center justify-center text-xl font-bold shadow-sm">
                        {initials || "P"}
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2 className="text-xl md:text-2xl font-bold text-slate-900 break-words">
                            {fullName}
                          </h2>
                          {applicant.posisi && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#2C5282] border border-blue-200">
                              <Briefcase className="size-3.5" />
                              {applicant.posisi}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                          {applicant.email && (
                            <a
                              href={`mailto:${applicant.email}`}
                              className="inline-flex items-center gap-1.5 hover:text-[#2C5282] transition-colors break-all"
                            >
                              <Mail className="size-4 text-slate-400 shrink-0" />
                              <span>{applicant.email}</span>
                            </a>
                          )}
                          {applicant.kontak && (
                            <a
                              href={`tel:${applicant.kontak}`}
                              className="inline-flex items-center gap-1.5 hover:text-[#2C5282] transition-colors"
                            >
                              <Phone className="size-4 text-slate-400 shrink-0" />
                              <span>{applicant.kontak}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <button
                        type="button"
                        disabled={updatingStatus !== null}
                        onClick={() => handleStatusUpdate("diterima")}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-[#3BB525] hover:bg-green-600 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-colors"
                      >
                        <Check className="size-4" />
                        <span>
                          {updatingStatus === "diterima"
                            ? "Memproses..."
                            : "Terima"}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={updatingStatus !== null}
                        onClick={() => handleStatusUpdate("ditolak")}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-[#C3423F] hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-colors"
                      >
                        <X className="size-4" />
                        <span>
                          {updatingStatus === "ditolak"
                            ? "Memproses..."
                            : "Tolak"}
                        </span>
                      </button>
                    </div>
                  </div>
                </section>

                {/* Two Column Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Left Column (2/3) */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Informasi Pelamar */}
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                      <h3 className="text-base font-semibold text-slate-900 pb-4 mb-5 border-b border-slate-100">
                        Informasi Akademik & Posisi
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                            <GraduationCap className="size-5" />
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Universitas
                            </p>
                            <p className="text-sm font-semibold text-slate-800 mt-0.5">
                              {applicant.universitas || "-"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                            <BookOpen className="size-5" />
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Jurusan
                            </p>
                            <p className="text-sm font-semibold text-slate-800 mt-0.5">
                              {applicant.jurusan || "-"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                            <Globe className="size-5" />
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Negara
                            </p>
                            <p className="text-sm font-semibold text-slate-800 mt-0.5">
                              {applicant.negara || "-"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                            <Briefcase className="size-5" />
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              Posisi yang Dilamar
                            </p>
                            <p className="text-sm font-semibold text-slate-800 mt-0.5">
                              {applicant.posisi || "-"}
                            </p>
                          </div>
                        </div>

                        {applicant.kelompok_peminatan && (
                          <div className="flex items-start gap-3">
                            <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                              <Layers className="size-5" />
                            </div>
                            <div>
                              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Kelompok Peminatan
                              </p>
                              <p className="text-sm font-semibold text-slate-800 mt-0.5">
                                {applicant.kelompok_peminatan}
                              </p>
                            </div>
                          </div>
                        )}

                        {applicant.batch !== undefined &&
                          applicant.batch !== "" && (
                            <div className="flex items-start gap-3">
                              <div className="p-2.5 rounded-xl bg-slate-100 text-[#2C5282] shrink-0">
                                <Calendar className="size-5" />
                              </div>
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  Batch
                                </p>
                                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                                  Batch {applicant.batch}
                                </p>
                              </div>
                            </div>
                          )}
                      </div>
                    </section>

                    {/* Keahlian / Skills */}
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                        <Sparkles className="size-4 text-[#2C5282]" />
                        <h3 className="text-base font-semibold text-slate-900">
                          Keahlian (Relevant Skills)
                        </h3>
                      </div>

                      {skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-medium bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 italic">
                          Tidak ada keahlian yang dicantumkan.
                        </p>
                      )}
                    </section>

                    {/* Motivasi */}
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                        <MessageSquareQuote className="size-4 text-[#2C5282]" />
                        <h3 className="text-base font-semibold text-slate-900">
                          Motivasi
                        </h3>
                      </div>

                      {applicant.motivasi ? (
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {applicant.motivasi}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 italic">
                          Tidak ada motivasi yang dicantumkan.
                        </p>
                      )}
                    </section>
                  </div>

                  {/* Right Column (1/3) */}
                  <div className="lg:col-span-1 space-y-6">
                    {/* Dokumen Lampiran */}
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                      <h3 className="text-base font-semibold text-slate-900 pb-4 mb-5 border-b border-slate-100">
                        Dokumen Lampiran
                      </h3>

                      <div className="space-y-4">
                        {/* CV Card */}
                        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-amber-100 text-[#D78108] shrink-0">
                              <FileText className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900">
                                Curriculum Vitae (CV)
                              </p>
                              <p className="text-xs text-slate-500">
                                {cvUrl
                                  ? "Dokumen tersedia untuk ditinjau"
                                  : "Dokumen tidak tersedia"}
                              </p>
                            </div>
                          </div>

                          {cvUrl ? (
                            <a
                              href={cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full inline-flex items-center justify-center gap-2 bg-[#D78108] hover:bg-[#b96d06] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                            >
                              <span>Lihat CV</span>
                              <ExternalLink className="size-4" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className="w-full inline-flex items-center justify-center gap-2 bg-slate-200 text-slate-400 text-sm font-semibold px-4 py-2.5 rounded-xl cursor-not-allowed"
                            >
                              CV Tidak Tersedia
                            </button>
                          )}
                        </div>

                        {/* Portofolio Card */}
                        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-100 text-[#2C5282] shrink-0">
                              <FolderGit2 className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900">
                                Portofolio
                              </p>
                              <p className="text-xs text-slate-500">
                                {portfolioUrl
                                  ? "Dokumen tersedia untuk ditinjau"
                                  : "Dokumen tidak tersedia"}
                              </p>
                            </div>
                          </div>

                          {portfolioUrl ? (
                            <a
                              href={portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full inline-flex items-center justify-center gap-2 bg-[#2C5282] hover:bg-[#1e3a5f] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                            >
                              <span>Lihat Portofolio</span>
                              <ExternalLink className="size-4" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className="w-full inline-flex items-center justify-center gap-2 bg-slate-200 text-slate-400 text-sm font-semibold px-4 py-2.5 rounded-xl cursor-not-allowed"
                            >
                              Portofolio Tidak Tersedia
                            </button>
                          )}
                        </div>
                      </div>
                    </section>

                    {/* Ringkasan Status */}
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
                      <h3 className="text-base font-semibold text-slate-900">
                        Status Lamaran
                      </h3>
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${statusConfig.badgeClass}`}
                      >
                        <StatusIcon className="size-3.5" />
                        <span>{statusConfig.label}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {statusConfig.description}
                      </p>
                      {applicant.created_at && (
                        <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                          Tanggal melamar:{" "}
                          {new Date(applicant.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </p>
                      )}
                    </section>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default InternshipDetailsAdmin;

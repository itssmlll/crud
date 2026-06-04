"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

const BASE_URL = "https://learn.smktelkom-mlg.sch.id/toko/api/public";
const IMAGE_BASE_URL = "https://learn.smktelkom-mlg.sch.id/toko/images/";
interface Barang {
  id: number;
  nama_barang: string;
  harga: number;
  stok: number;
  gambar: string;
  deskripsi?: string;
}

export default function AdminDashboard() {
  const [barangList, setBarangList] = useState<Barang[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [token, setToken] = useState<string | null>(null);

  // State untuk form Modal (Tambah / Edit)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  
  // Form Fields
  const [namaBarang, setNamaBarang] = useState<string>("");
  const [harga, setHarga] = useState<string>("");
  const [stok, setStok] = useState<string>("");
  const [deskripsi, setDeskripsi] = useState<string>("");
  const [fileGambar, setFileGambar] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    // Mengambil token dari localStorage (bisa diset saat login di endpoint /login)
    const savedToken = localStorage.getItem("admin_token");
    setToken(savedToken);
    fetchBarang();
  }, []);

  // 1. READ - Ambil Data Barang
  const fetchBarang = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/barang`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setBarangList(data);
      } else if (data.data && Array.isArray(data.data)) {
        setBarangList(data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data produk:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Perubahan File Gambar & Preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileGambar(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // 2. CREATE & UPDATE - Simpan Data
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Siapkan Multipart/Form-Data sesuai standar API upload file
    const formData = new FormData();
    formData.append("nama_barang", namaBarang);
    formData.append("harga", harga);
    formData.append("stok", stok);
    formData.append("deskripsi", deskripsi);
    if (fileGambar) {
      formData.append("gambar", fileGambar);
    }

    // Tentukan URL endpoint dan Method berdasarkan aksi (Insert / Update)
    const url = isEditing 
      ? `${BASE_URL}/barang/${currentId}` 
      : `${BASE_URL}/barang`;
    
    // Catatan: Sesuai screenshot Postman Anda, Update Barang menggunakan POST atau PUT tergantung struktur backend, umumnya REST API menggunakan POST/PUT
    const method = "POST"; 

    try {
      const res = await fetch(url, {
        method: method,
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
        body: formData,
      });

      if (res.ok) {
        alert(isEditing ? "🎉 Produk berhasil diperbarui!" : "🚀 Produk baru berhasil ditambahkan!");
        setIsModalOpen(false);
        fetchBarang();
      } else {
        const errData = await res.json();
        alert(`❌ Gagal menyimpan: ${errData.message || res.statusText}`);
      }
    } catch (error) {
      console.error("Error saving data:", error);
      alert("❌ Terjadi kesalahan koneksi ke server.");
    }
  };

  // 3. DELETE - Hapus Data
  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus produk estetik ini? 🥺")) return;

    try {
      const res = await fetch(`${BASE_URL}/barang/${id}`, {
        method: "DELETE",
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
      });

      if (res.ok) {
        alert("🗑️ Produk berhasil dihapus!");
        fetchBarang();
      } else {
        alert("❌ Gagal menghapus produk.");
      }
    } catch (error) {
      console.error("Error deleting:", error);
    }
  };

  // Trigger Edit Mode
  const openEditModal = (barang: Barang) => {
    setIsEditing(true);
    setCurrentId(barang.id);
    setNamaBarang(barang.nama_barang);
    setHarga(barang.harga.toString());
    setStok(barang.stok.toString());
    setDeskripsi(barang.deskripsi || "");
    setPreviewUrl(barang.gambar.startsWith("http") ? barang.gambar : `${IMAGE_BASE_URL}${barang.gambar}`);
    setFileGambar(null);
    setIsModalOpen(true);
  };

  // Filter pencarian barang
  const filteredBarang = barangList.filter((item) =>
    item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-950 via-purple-950 to-blue-950 text-white p-6 md:p-12 font-sans antialiased selection:bg-pink-500 selection:text-white">
      
      {/* HEADER PANEL */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl transition-all duration-500 hover:border-purple-500/30">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 bg-clip-text text-transparent drop-shadow">
            🌈 Admin Toko Gadget & Barang
          </h1>
          <p className="text-slate-400 text-sm mt-1">Kelola inventaris toko online dengan transisi & animasi modern.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xl">🔍</span>
            <input 
              type="text" 
              placeholder="Cari nama barang..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-3 bg-white/10 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all placeholder:text-slate-500 text-white"
            />
          </div>

          <button 
            onClick={() => {
              setIsEditing(false);
              setNamaBarang("");
              setHarga("");
              setStok("");
              setDeskripsi("");
              setPreviewUrl(null);
              setFileGambar(null);
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:opacity-90 active:scale-95 text-white font-bold rounded-2xl shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <span>✨</span> Tambah Produk Baru
          </button>
        </div>
      </header>

      {/* LOADING STATE */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-pink-400 font-medium animate-pulse tracking-widest">Sinkronisasi API Postman...</p>
        </div>
      ) : (
        /* GRID LAYOUT CARDS */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredBarang.length > 0 ? (
            filteredBarang.map((barang) => (
              <div 
                key={barang.id} 
                className="group relative bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl overflow-hidden shadow-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:bg-white/10 hover:border-pink-500/40"
              >
                {/* Image Container */}
                <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                  <img
                    src={barang.gambar.startsWith("http") ? barang.gambar : `${IMAGE_BASE_URL}${barang.gambar}`}
                    alt={barang.nama_barang}
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600";
                    }}
                  />
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs font-bold text-yellow-400 flex items-center gap-1">
                    📦 Stok: {barang.stok}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold tracking-tight text-white line-clamp-1 group-hover:text-pink-400 transition-colors">
                    {barang.nama_barang}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 min-h-[2rem]">
                    {barang.deskripsi || "Tidak ada deskripsi produk untuk item estetik ini."}
                  </p>
                  
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                      Rp {Number(barang.harga).toLocaleString("id-ID")}
                    </span>
                  </div>

                  {/* Actions Button Panel */}
                  <div className="mt-6 grid grid-cols-2 gap-3 opacity-90 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(barang)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black rounded-xl font-bold transition-all text-sm border border-amber-500/30"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(barang.id)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white rounded-xl font-bold transition-all text-sm border border-rose-500/30"
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
              <span className="text-5xl">🏝️</span>
              <p className="text-slate-400 mt-4 text-lg font-medium">Barang tidak ditemukan atau data kosong.</p>
            </div>
          )}
        </div>
      )}

      {/* DYNAMIC MODAL COMPONENT (INSERT & UPDATE) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="bg-gradient-to-b from-slate-900 to-purple-950 w-full max-w-lg rounded-3xl border border-white/20 shadow-2xl p-6 md:p-8 transform scale-100 transition-all animate-slide-up">
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500">
                {isEditing ? "🔮 Edit Detail Produk" : "🚀 Tambah Item Baru"}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-white hover:bg-rose-500 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nama Barang</label>
                <input 
                  type="text" 
                  required
                  value={namaBarang}
                  onChange={(e) => setNamaBarang(e.target.value)}
                  className="w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 text-white outline-none transition-all"
                  placeholder="Contoh: iPhone 15 Pro Max"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Harga (IDR)</label>
                  <input 
                    type="number" 
                    required
                    value={harga}
                    onChange={(e) => setHarga(e.target.value)}
                    className="w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 text-white outline-none transition-all"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Stok Gudang</label>
                  <input 
                    type="number" 
                    required
                    value={stok}
                    onChange={(e) => setStok(e.target.value)}
                    className="w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 text-white outline-none transition-all"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Deskripsi Produk</label>
                <textarea 
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 text-white outline-none transition-all h-20 resize-none"
                  placeholder="Tulis spesifikasi singkat produk..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Foto Sampul Produk</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-pink-500 file:text-white hover:file:bg-pink-600 file:cursor-pointer cursor-pointer"
                />
                
                {/* Image Live Preview */}
                {previewUrl && (
                  <div className="mt-3 relative h-28 w-28 rounded-xl overflow-hidden border-2 border-pink-500/40">
                    <img src={previewUrl} alt="Preview" className="object-cover w-full h-full" />
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 text-white font-bold rounded-xl shadow-lg transition-all transform active:scale-95"
                >
                  {isEditing ? "💾 Simpan Perubahan" : "🚀 Posting Barang"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
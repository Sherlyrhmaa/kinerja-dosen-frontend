'use client';

import { useState, useEffect, useRef } from 'react';
import { Pencil, Trash2, TrendingUp, Calendar, CheckCircle, FileText, BookOpen, Users, UsersRound, CalendarDays, Clock, Percent } from 'lucide-react';

const STRAPI_URL = 'https://secure-virtue-d35870a0ac.strapiapp.com';
const STRAPI_API_URL = `${STRAPI_URL}/api`;

// ============ FETCH FUNCTIONS ============
const fetchKinerjaDosen = async () => {
  const params = new URLSearchParams({
    'pagination[pageSize]': 1000
  });
  
  params.append('populate[0]', 'dosen');
  params.append('populate[1]', 'matakuliah');
  
  const url = `${STRAPI_API_URL}/kinerja-dosens?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    const txt = await response.text();
    throw new Error('Gagal mengambil data Kinerja Dosen: ' + txt);
  }
  return response.json();
};

const fetchDosen = async () => {
  const params = new URLSearchParams({
    'pagination[pageSize]': 1000
  });
  
  params.append('populate[0]', 'matakuliahs');
  
  const response = await fetch(`${STRAPI_API_URL}/dosens?${params.toString()}`);
  if (!response.ok) {
    const txt = await response.text();
    throw new Error('Gagal mengambil data Dosen: ' + txt);
  }
  return response.json();
};

const fetchMatakuliah = async () => {
  const response = await fetch(`${STRAPI_API_URL}/matakuliahs?pagination[pageSize]=1000`);
  if (!response.ok) {
    const txt = await response.text();
    throw new Error('Gagal mengambil data Mata Kuliah: ' + txt);
  }
  return response.json();
};

// ============ UPLOAD FUNCTION (tidak dipakai lagi, tapi biarkan saja) ============
const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('files', file);
  
  const response = await fetch(`${STRAPI_URL}/api/upload`, {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gagal upload file: ${error}`);
  }
  
  const data = await response.json();
  return data[0];
};

// ============ MODAL COMPONENT ============
function ModalForm({
  isOpen,
  onClose,
  onSave,
  initialData,
  dosenList,
  matakuliahList,
  isLoading,
}) {
  const [formData, setFormData] = useState({
    dosenDocumentId: null,
    dosenNidn: '',
    dosenNama: '',
    
    dosenPenelitian: false,
    dosenPengabdian: false,
    
    matakuliahDocumentId: null,
    matakuliahNama: '',
    matakuliahKelas: '',
    
    materi: false,
    
    tanggal: new Date().toISOString().split('T')[0],
    sesuai_rps: '',
    kehadiran: false,
  });

  const [availableMatkul, setAvailableMatkul] = useState([]);

  const dosenListRef = useRef(dosenList);
  
  useEffect(() => {
    dosenListRef.current = dosenList;
  }, [dosenList]);

  useEffect(() => {
    if (initialData) {
      let dosen = initialData.dosen || {};
      
      if (dosen.documentId && dosenListRef.current.length > 0) {
        const fullDosen = dosenListRef.current.find(d => d.documentId === dosen.documentId);
        if (fullDosen) {
          dosen = fullDosen;
        }
      }
      
      const matakuliah = initialData.matakuliah || {};
      
      let tanggalValue = new Date().toISOString().split('T')[0];
      if (initialData.tanggal) {
        tanggalValue = initialData.tanggal.split('T')[0];
      }
      
      setFormData({
        dosenDocumentId: dosen.documentId || null,
        dosenNidn: dosen.nidn || '',
        dosenNama: dosen.nama_dosen || '',
        
        dosenPenelitian: dosen.penelitian || false,
        dosenPengabdian: dosen.pengabdian || false,
        
        matakuliahDocumentId: matakuliah.documentId || null,
        matakuliahNama: matakuliah.nama_matakuliah || '',
        matakuliahKelas: matakuliah.kelas || '',
        
        materi: initialData.materi || false,
        
        tanggal: tanggalValue,
        sesuai_rps: initialData.sesuai_rps || '',
        kehadiran: initialData.kehadiran || false,
      });

      if (dosen.matakuliahs) {
        setAvailableMatkul(dosen.matakuliahs);
      }
    } else {
      setFormData({
        dosenDocumentId: null,
        dosenNidn: '',
        dosenNama: '',
        
        dosenPenelitian: false,
        dosenPengabdian: false,
        
        matakuliahDocumentId: null,
        matakuliahNama: '',
        matakuliahKelas: '',
        
        materi: false,
        
        tanggal: new Date().toISOString().split('T')[0],
        sesuai_rps: '',
        kehadiran: false,
      });
      setAvailableMatkul([]);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSave = {
      ...formData,
      sesuai_rps: formData.sesuai_rps === '' ? null : parseInt(formData.sesuai_rps)
    };
    onSave(dataToSave);
  };

  const handleDosenChange = (e) => {
    const dosenId = e.target.value;
    if (!dosenId) {
      setFormData({
        ...formData,
        dosenDocumentId: null,
        dosenNidn: '',
        dosenNama: '',
        dosenPenelitian: false,
        dosenPengabdian: false,
        matakuliahDocumentId: null,
        matakuliahNama: '',
        matakuliahKelas: '',
      });
      setAvailableMatkul([]);
      return;
    }

    const selectedDosen = dosenList.find(d => d.documentId === dosenId);
    if (selectedDosen) {
      setFormData({
        ...formData,
        dosenDocumentId: selectedDosen.documentId,
        dosenNidn: selectedDosen.nidn || '',
        dosenNama: selectedDosen.nama_dosen || '',
        dosenPenelitian: selectedDosen.penelitian || false,
        dosenPengabdian: selectedDosen.pengabdian || false,
        matakuliahDocumentId: null,
        matakuliahNama: '',
        matakuliahKelas: '',
      });

      setAvailableMatkul(selectedDosen.matakuliahs || []);
    }
  };

  const handleMatkulChange = (e) => {
    const matkulId = e.target.value;
    if (!matkulId) {
      setFormData({
        ...formData,
        matakuliahDocumentId: null,
        matakuliahNama: '',
        matakuliahKelas: '',
      });
      return;
    }

    const selectedMatkul = availableMatkul.find(m => m.documentId === matkulId);
    if (selectedMatkul) {
      setFormData({
        ...formData,
        matakuliahDocumentId: selectedMatkul.documentId,
        matakuliahNama: selectedMatkul.nama_matakuliah || '',
        matakuliahKelas: selectedMatkul.kelas || '',
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 pb-3 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {initialData ? 'Edit Data Kinerja Dosen' : 'Tambah Data Kinerja Dosen'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Card Dosen */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-[#1e3c72] px-4 py-3">
              <h3 className="font-medium text-white">Data Dosen</h3>
            </div>
            <div className="p-4 bg-white">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Dosen <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.dosenDocumentId || ''}
                    onChange={handleDosenChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3c72] focus:border-[#1e3c72]"
                    required
                  >
                    <option value="">-- Pilih Dosen --</option>
                    {dosenList.map((dosen) => (
                      <option key={dosen.documentId} value={dosen.documentId}>
                        {dosen.nama_dosen}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NIDN
                  </label>
                  <input
                    type="text"
                    value={formData.dosenNidn}
                    readOnly
                    className="w-full bg-gray-100 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-600"
                    placeholder="NIDN akan otomatis terisi"
                  />
                </div>
              </div>

              {/* Status Penelitian */}
              <div className="mb-4 border border-gray-200 rounded-md p-3">
                <h4 className="font-medium text-gray-700 mb-2 text-sm">Penelitian</h4>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="penelitian"
                      checked={formData.dosenPenelitian === true}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          dosenPenelitian: true
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Ada</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="penelitian"
                      checked={formData.dosenPenelitian === false}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          dosenPenelitian: false
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Tidak Ada</span>
                  </label>
                </div>
              </div>

              {/* Status Pengabdian */}
              <div className="border border-gray-200 rounded-md p-3">
                <h4 className="font-medium text-gray-700 mb-2 text-sm">Pengabdian</h4>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="pengabdian"
                      checked={formData.dosenPengabdian === true}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          dosenPengabdian: true
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Ada</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="pengabdian"
                      checked={formData.dosenPengabdian === false}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          dosenPengabdian: false
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Tidak Ada</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Card Mata Kuliah */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-[#1e3c72] px-4 py-3">
              <h3 className="font-medium text-white">Data Mata Kuliah</h3>
            </div>
            <div className="p-4 bg-white">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mata Kuliah <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.matakuliahDocumentId || ''}
                    onChange={handleMatkulChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3c72] focus:border-[#1e3c72]"
                    required
                    disabled={!formData.dosenDocumentId || availableMatkul.length === 0}
                  >
                    <option value="">-- Pilih Mata Kuliah --</option>
                    {availableMatkul.map((matkul) => (
                      <option key={matkul.documentId} value={matkul.documentId}>
                        {matkul.nama_matakuliah}
                      </option>
                    ))}
                  </select>
                  {!formData.dosenDocumentId && (
                    <p className="text-xs text-red-500 mt-1">Pilih dosen terlebih dahulu</p>
                  )}
                  {formData.dosenDocumentId && availableMatkul.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">Dosen ini tidak memiliki mata kuliah</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kelas
                  </label>
                  <input
                    type="text"
                    value={formData.matakuliahKelas}
                    readOnly
                    className="w-full bg-gray-100 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-600"
                    placeholder="Kelas akan otomatis terisi"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card Kinerja */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-[#1e3c72] px-4 py-3">
              <h3 className="font-medium text-white">Data Kinerja</h3>
            </div>
            <div className="p-4 bg-white space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Pertemuan <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3c72] focus:border-[#1e3c72]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Kehadiran</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="kehadiran"
                      checked={formData.kehadiran === true}
                      onChange={() => setFormData({ ...formData, kehadiran: true })}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Hadir</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="kehadiran"
                      checked={formData.kehadiran === false}
                      onChange={() => setFormData({ ...formData, kehadiran: false })}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Tidak Hadir</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Materi Perkuliahan</label>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="materi"
                      checked={formData.materi === true}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          materi: true
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Ada</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="materi"
                      checked={formData.materi === false}
                      onChange={() => {
                        setFormData({ 
                          ...formData, 
                          materi: false
                        });
                      }}
                      className="w-4 h-4 text-[#1e3c72]"
                    />
                    <span className="text-sm">Tidak Ada</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sesuai RPS (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.sesuai_rps}
                  onChange={(e) => setFormData({ ...formData, sesuai_rps: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#1e3c72] focus:border-[#1e3c72]"
                  placeholder="Kosongkan jika belum ada"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-[#1e3c72] text-white rounded-md px-4 py-2.5 text-sm font-medium hover:bg-[#2a5298] disabled:bg-gray-400 transition-colors"
            >
              {isLoading ? 'Menyimpan...' : 'Simpan Data'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 bg-gray-100 text-gray-700 rounded-md px-4 py-2.5 text-sm font-medium hover:bg-gray-200 disabled:bg-gray-100 transition-colors border border-gray-300"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ MAIN PAGE COMPONENT ============
export default function KinerjaDosen() {
  const [dataKinerja, setDataKinerja] = useState([]);
  const [dosenList, setDosenList] = useState([]);
  const [matakuliahList, setMatakuliahList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [expandedDosen, setExpandedDosen] = useState({});
  
  const [filterNama, setFilterNama] = useState('');
  const [filterBulan, setFilterBulan] = useState('');
  const [filterTahun, setFilterTahun] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [kinerjaRes, dosenRes, matakuliahRes] = await Promise.all([
        fetchKinerjaDosen(),
        fetchDosen(),
        fetchMatakuliah()
      ]);

      setDataKinerja(kinerjaRes.data || []);
      setDosenList(dosenRes.data || []);
      setMatakuliahList(matakuliahRes.data || []);
      
      console.log('✅ Data dosen dengan matakuliah:', dosenRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (formData) => {
    if (!formData.dosenDocumentId) {
      setError('Pilih dosen terlebih dahulu');
      return;
    }
    if (!formData.matakuliahDocumentId) {
      setError('Pilih mata kuliah terlebih dahulu');
      return;
    }
    if (!formData.tanggal) {
      setError('Tanggal harus diisi');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const dosenPayload = {
        nidn: formData.dosenNidn,
        nama_dosen: formData.dosenNama,
        penelitian: formData.dosenPenelitian,
        pengabdian: formData.dosenPengabdian,
      };

      try {
        const dosenResponse = await fetch(`${STRAPI_API_URL}/dosens/${formData.dosenDocumentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: dosenPayload }),
        });

        if (!dosenResponse.ok) {
          const errorText = await dosenResponse.text();
          console.warn('Gagal update dosen:', errorText);
          setError('Data kinerja tersimpan, tapi data dosen gagal diupdate. Cek konsol untuk detail.');
        } else {
          console.log('✅ Dosen berhasil diupdate');
        }
      } catch (dosenErr) {
        console.warn('Error saat update dosen:', dosenErr);
        setError('Data kinerja tersimpan, tapi terjadi error saat update dosen.');
      }

      const kinerjaPayload = {
        dosen: formData.dosenDocumentId,
        matakuliah: formData.matakuliahDocumentId,
        materi: formData.materi,
        tanggal: formData.tanggal,
        sesuai_rps: formData.sesuai_rps === '' ? null : parseInt(formData.sesuai_rps),
        kehadiran: formData.kehadiran,
      };

      let response;
      if (editingData) {
        response = await fetch(`${STRAPI_API_URL}/kinerja-dosens/${editingData.documentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: kinerjaPayload }),
        });
      } else {
        response = await fetch(`${STRAPI_API_URL}/kinerja-dosens`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: kinerjaPayload }),
        });
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gagal menyimpan data kinerja: ${errorText}`);
      }

      const responseData = await response.json();
      console.log('✅ Data kinerja berhasil disimpan:', responseData);

      setSuccessMessage(editingData ? 'Data berhasil diupdate' : 'Data berhasil ditambahkan');
      setModalOpen(false);
      await loadAllData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error saving:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('Menghapus data dengan ID:', deleteConfirmId);
      
      const response = await fetch(`${STRAPI_API_URL}/kinerja-dosens/${deleteConfirmId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gagal menghapus: ${errorText}`);
      }

      setDeleteConfirmId(null);
      await loadAllData();
      setSuccessMessage('Data berhasil dihapus');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error deleting:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFileUrl = (file) => {
    if (!file) return null;
    if (file.url) {
      return `${STRAPI_URL}${file.url}`;
    }
    return null;
  };

  const getFileName = (file) => {
    if (!file) return '-';
    const name = file.name || 'File';
    return name.length > 30 ? name.substring(0, 27) + '...' : name;
  };

  const renderFiles = (files) => {
    if (!files) return '-';
    const fileArray = Array.isArray(files) ? files : [files];
    if (fileArray.length === 0) return '-';
    
    return (
      <div className="flex flex-col gap-1">
        {fileArray.map((file, idx) => (
          <a 
            key={idx}
            href={getFileUrl(file)} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-gray-600 hover:text-[#1e3c72] text-xs underline underline-offset-2 hover:no-underline transition-colors"
            title={file.name || 'File'}
          >
            {getFileName(file)}
          </a>
        ))}
      </div>
    );
  };

  const formatTanggal = (tanggal) => {
    if (!tanggal) return '-';
    try {
      const date = new Date(tanggal);
      if (isNaN(date.getTime())) return '-';
      
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).replace('.', '');
    } catch (e) {
      return '-';
    }
  };

  const filterData = (data) => {
    let filteredData = [...data];
    
    if (filterNama) {
      filteredData = filteredData.filter(item => 
        item.dosen?.nama_dosen?.toLowerCase().includes(filterNama.toLowerCase())
      );
    }
    
    if (filterBulan) {
      filteredData = filteredData.filter(item => {
        const tanggal = new Date(item.tanggal);
        return (tanggal.getMonth() + 1).toString() === filterBulan;
      });
    }
    
    if (filterTahun) {
      filteredData = filteredData.filter(item => {
        const tanggal = new Date(item.tanggal);
        return tanggal.getFullYear().toString() === filterTahun;
      });
    }
    
    return filteredData;
  };

  const groupByDosen = (data) => {
    const grouped = {};
    data.forEach(item => {
      const nidn = item.dosen?.nidn;
      if (!nidn) return;
      
      if (!grouped[nidn]) {
        grouped[nidn] = {
          dosen: item.dosen,
          matakuliah: []
        };
      }
      grouped[nidn].matakuliah.push(item);
    });
    return grouped;
  };

  const getKehadiranPercentage = (totalHadir, totalData) => {
    if (totalData === 0) return 0;
    return Math.round((totalHadir / totalData) * 100);
  };

  const getRpsTrendPerBulan = (dataDosen) => {
    const trend = {};
    
    dataDosen.forEach(item => {
      if (item.sesuai_rps) {
        const tanggal = new Date(item.tanggal);
        const bulan = tanggal.toLocaleDateString('id-ID', { month: 'short' }).replace('.', '');
        const tahun = tanggal.getFullYear();
        const key = `${bulan} ${tahun}`;
        
        if (!trend[key]) {
          trend[key] = {
            total: 0,
            count: 0
          };
        }
        trend[key].total += item.sesuai_rps;
        trend[key].count++;
      }
    });
    
    const result = {};
    Object.keys(trend).forEach(key => {
      result[key] = Math.round(trend[key].total / trend[key].count);
    });
    
    return result;
  };

  const getPertemuanPerMatkul = (dataDosen) => {
    const perMatkul = {};
    
    dataDosen.forEach(item => {
      const matkul = item.matakuliah?.nama_matakuliah || 'Tanpa Matkul';
      const kelas = item.matakuliah?.kelas || '';
      const key = `${matkul} - ${kelas}`;
      
      if (!perMatkul[key]) {
        perMatkul[key] = 0;
      }
      perMatkul[key]++;
    });
    
    return perMatkul;
  };

  const getDosenStats = (dosenId, dataDosen) => {
    const perBulan = {};
    let totalHadir = 0;
    let totalRPS = 0;
    let rpsCount = 0;
    
    dataDosen.forEach(item => {
      const tanggal = new Date(item.tanggal);
      const bulan = tanggal.toLocaleDateString('id-ID', { month: 'short' }).replace('.', '');
      const tahun = tanggal.getFullYear();
      const key = `${bulan} ${tahun}`;
      
      if (!perBulan[key]) {
        perBulan[key] = 0;
      }
      perBulan[key]++;
      
      if (item.kehadiran) totalHadir++;
      
      if (item.sesuai_rps) {
        totalRPS += item.sesuai_rps;
        rpsCount++;
      }
    });
    
    const dosen = dosenList.find(d => d.documentId === dosenId);
    
    return {
      perBulan,
      totalHadir,
      rataRPS: rpsCount > 0 ? Math.round(totalRPS / rpsCount) : 0,
      totalData: dataDosen.length,
      persentaseHadir: getKehadiranPercentage(totalHadir, dataDosen.length),
      trendRPS: getRpsTrendPerBulan(dataDosen),
      perMatkul: getPertemuanPerMatkul(dataDosen)
    };
  };

  const resetFilter = () => {
    setFilterNama('');
    setFilterBulan('');
    setFilterTahun('');
  };

  const filteredKinerja = filterData(dataKinerja);
  
  const sortDataByDate = (data) => {
    return [...data].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  };

  const groupedData = groupByDosen(filteredKinerja);
  
  const sortedGroupedData = Object.entries(groupedData).sort((a, b) => {
    const namaA = a[1].dosen?.nama_dosen || '';
    const namaB = b[1].dosen?.nama_dosen || '';
    return namaA.localeCompare(namaB, 'id');
  });

  Object.keys(groupedData).forEach(nidn => {
    groupedData[nidn].matakuliah = sortDataByDate(groupedData[nidn].matakuliah);
  });

  const toggleExpand = (nidn) => {
    setExpandedDosen(prev => ({
      ...prev,
      [nidn]: !prev[nidn]
    }));
  };

  const expandAll = () => {
    const allExpanded = {};
    Object.keys(groupedData).forEach(nidn => {
      allExpanded[nidn] = true;
    });
    setExpandedDosen(allExpanded);
  };

  const collapseAll = () => {
    setExpandedDosen({});
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-[#1e3c72] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center h-auto sm:h-16 py-4 sm:py-0 gap-4 sm:gap-0">
            <div>
              <h1 className="text-xl font-semibold">Aplikasi Kinerja Dosen</h1>
              <p className="text-blue-200 text-xs">Tahun Ajaran 2025/2026 | Semester Genap</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={expandAll}
                className="px-3 py-1.5 text-sm bg-white/10 hover:bg-white/20 rounded transition-colors"
              >
                Expand All
              </button>
              <button
                onClick={collapseAll}
                className="px-3 py-1.5 text-sm bg-white/10 hover:bg-white/20 rounded transition-colors"
              >
                Collapse All
              </button>
              <button
                onClick={() => {
                  setEditingData(null);
                  setModalOpen(true);
                }}
                className="px-4 py-1.5 bg-white text-[#1e3c72] text-sm font-medium rounded hover:bg-blue-50 transition-colors"
                disabled={loading}
              >
                + Tambah Data
              </button>
            </div>
          </div>

          {/* Filter Section */}
          <div className="py-3 border-t border-white/20">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={filterNama}
                onChange={(e) => setFilterNama(e.target.value)}
                placeholder="Cari nama dosen..."
                className="flex-1 min-w-[200px] px-3 py-1.5 bg-white/10 border border-white/30 rounded text-sm text-white placeholder-blue-200/70 focus:outline-none focus:ring-1 focus:ring-white"
              />

              <select
                value={filterBulan}
                onChange={(e) => setFilterBulan(e.target.value)}
                className="w-24 sm:w-32 px-3 py-1.5 bg-white/10 border border-white/30 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-white"
              >
                <option value="" className="bg-[#1e3c72]">Bulan</option>
                <option value="1" className="bg-[#1e3c72]">Jan</option>
                <option value="2" className="bg-[#1e3c72]">Feb</option>
                <option value="3" className="bg-[#1e3c72]">Mar</option>
                <option value="4" className="bg-[#1e3c72]">Apr</option>
                <option value="5" className="bg-[#1e3c72]">Mei</option>
                <option value="6" className="bg-[#1e3c72]">Jun</option>
                <option value="7" className="bg-[#1e3c72]">Jul</option>
                <option value="8" className="bg-[#1e3c72]">Agu</option>
                <option value="9" className="bg-[#1e3c72]">Sep</option>
                <option value="10" className="bg-[#1e3c72]">Okt</option>
                <option value="11" className="bg-[#1e3c72]">Nov</option>
                <option value="12" className="bg-[#1e3c72]">Des</option>
              </select>

              <select
                value={filterTahun}
                onChange={(e) => setFilterTahun(e.target.value)}
                className="w-20 sm:w-24 px-3 py-1.5 bg-white/10 border border-white/30 rounded text-sm text-white focus:outline-none focus:ring-1 focus:ring-white"
              >
                <option value="" className="bg-[#1e3c72]">Tahun</option>
                <option value="2025" className="bg-[#1e3c72]">2025</option>
                <option value="2026" className="bg-[#1e3c72]">2026</option>
              </select>

              {(filterNama || filterBulan || filterTahun) && (
                <button
                  onClick={resetFilter}
                  className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded text-sm text-white transition-colors"
                >
                  Reset
                </button>
              )}

              <span className="ml-auto text-sm text-blue-200">
                {filteredKinerja.length} data
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Messages */}
        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && Object.keys(groupedData).length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <div className="text-gray-300 text-4xl mb-3">⏳</div>
            <div className="text-gray-500">Memuat data...</div>
          </div>
        )}

        {/* Empty State */}
        {!loading && Object.keys(groupedData).length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <div className="text-gray-300 text-4xl mb-3">📋</div>
            <div className="text-gray-700 font-medium mb-2">Belum ada data kinerja dosen</div>
            <button
              onClick={() => {
                setEditingData(null);
                setModalOpen(true);
              }}
              className="px-4 py-2 bg-[#1e3c72] text-white text-sm rounded hover:bg-[#2a5298] transition-colors"
            >
              + Tambah Data
            </button>
          </div>
        )}

        {/* Daftar Dosen dengan Nomor Urut */}
        {sortedGroupedData.length > 0 && (
          <div className="space-y-4">
            {sortedGroupedData.map(([nidn, group], index) => {
              const dosen = group.dosen;
              const isExpanded = expandedDosen[nidn];
              const stats = getDosenStats(dosen?.documentId, group.matakuliah);
              
              return (
                <div key={nidn} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div 
                    onClick={() => toggleExpand(nidn)}
                    className="px-4 py-3 bg-gray-50 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`text-gray-400 text-xs transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                          ▶
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#1e3c72] bg-gray-200 rounded-full w-6 h-6 flex items-center justify-center">
                            {index + 1}
                          </span>
                          <div>
                            <h2 className="font-bold text-[#1e3c72]">{dosen.nama_dosen || '-'}</h2>
                            <p className="text-xs text-gray-500">NIDN: {dosen.nidn || '-'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        {group.matakuliah.length} pertemuan
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
                        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                          <div className="flex items-center gap-1 text-xs font-medium text-gray-500 mb-2">
                            <Calendar size={14} className="text-[#1e3c72]" />
                            <span>Per Bulan</span>
                          </div>
                          <div className="space-y-1">
                            {Object.entries(stats.perBulan).map(([bulan, jumlah]) => (
                              <div key={bulan} className="flex justify-between text-xs">
                                <span className="text-gray-600">{bulan}</span>
                                <span className="font-medium text-[#1e3c72]">{jumlah}x</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                          <div className="flex items-center gap-1 text-xs font-medium text-gray-500 mb-1">
                            <CheckCircle size={14} className="text-emerald-700" />
                            <span>Hadir</span>
                          </div>
                          <div className="text-lg font-semibold text-emerald-700">{stats.totalHadir}</div>
                          <div className="text-xs text-gray-500">
                            {stats.totalHadir} dari {stats.totalData} ({stats.persentaseHadir}%)
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                          <div className="flex items-center gap-1 text-xs font-medium text-gray-500 mb-1">
                            <TrendingUp size={14} className="text-[#1e3c72]" />
                            <span>Rata RPS</span>
                          </div>
                          <div className="text-lg font-semibold text-[#1e3c72]">{stats.rataRPS}%</div>
                          <div className="text-xs text-gray-500">{stats.totalData} data</div>
                        </div>
                      </div>

                      <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-sm">
                        <div className="min-w-[1400px]">
                          <table className="w-full">
                            <thead className="bg-gray-200">
                              <tr>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">No</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Tanggal</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Mata Kuliah</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Kelas</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Materi</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">RPS</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Kehadiran</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Penelitian</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase border-r border-gray-300 whitespace-nowrap border-b border-gray-400">Pengabdian</th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase whitespace-nowrap border-b border-gray-400">Aksi</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-300">
                              {group.matakuliah.map((item, idx) => {
                                const matakuliah = item.matakuliah || {};
                                return (
                                  <tr key={item.documentId} className="hover:bg-gray-50">
                                    <td className="px-3 py-2 text-sm text-gray-700 border-r border-gray-300 whitespace-nowrap">{idx + 1}</td>
                                    <td className="px-3 py-2 text-sm text-gray-700 border-r border-gray-300 whitespace-nowrap">{formatTanggal(item.tanggal)}</td>
                                    <td className="px-3 py-2 text-sm text-gray-800 border-r border-gray-300 whitespace-nowrap">{matakuliah.nama_matakuliah || '-'}</td>
                                    <td className="px-3 py-2 text-sm text-gray-700 border-r border-gray-300 whitespace-nowrap">{matakuliah.kelas || '-'}</td>
                                    <td className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap">
                                      {item.materi ? (
                                        <span className="text-emerald-700 font-medium">Ada</span>
                                      ) : (
                                        <span className="text-red-600">Tidak Ada</span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap">
                                      {item.sesuai_rps ? (
                                        <span className="text-[#1e3c72] font-medium">{item.sesuai_rps}%</span>
                                      ) : '-'}
                                    </td>
                                    <td className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap">
                                      {item.kehadiran ? (
                                        <span className="text-emerald-700 font-medium">Hadir</span>
                                      ) : (
                                        <span className="text-red-600 font-medium">Tidak Hadir</span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap">
                                      {dosen.penelitian ? (
                                        <span className="text-emerald-700 font-medium">Ada</span>
                                      ) : (
                                        <span className="text-red-600">Tidak Ada</span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2 text-sm border-r border-gray-300 whitespace-nowrap">
                                      {dosen.pengabdian ? (
                                        <span className="text-emerald-700 font-medium">Ada</span>
                                      ) : (
                                        <span className="text-red-600">Tidak Ada</span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2 text-sm whitespace-nowrap">
                                      <div className="flex items-center gap-2">
                                        <button 
                                          onClick={() => { 
                                            setEditingData(item); 
                                            setModalOpen(true); 
                                          }} 
                                          className="text-gray-500 hover:text-[#1e3c72] transition-colors p-1 rounded hover:bg-gray-100"
                                          title="Edit"
                                        >
                                          <Pencil size={16} />
                                        </button>
                                        <button 
                                          onClick={() => setDeleteConfirmId(item.documentId)} 
                                          className="text-gray-500 hover:text-red-600 transition-colors p-1 rounded hover:bg-gray-100"
                                          title="Hapus"
                                        >
                                          <Trash2 size={16} />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialData={editingData}
        dosenList={dosenList}
        matakuliahList={matakuliahList}
        isLoading={loading}
      />

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-2">Konfirmasi Hapus</h2>
            <p className="text-sm text-gray-600 mb-4">Yakin ingin menghapus data ini?</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white rounded px-4 py-2 text-sm hover:bg-red-700">
                Hapus
              </button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 bg-gray-100 text-gray-700 rounded px-4 py-2 text-sm hover:bg-gray-200 border border-gray-300">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
/**
 * AdminDonorSchedules.jsx
 * Admin page for managing donor schedules
 * src/pages/admin/AdminDonorSchedules.jsx
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  CheckCircle, 
  Clock, 
  Users,
  Search,
  X,
  Check,
  XCircle,
  ArrowLeft,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

const AdminDonorSchedules = () => {
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('all');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/donor-schedules', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSchedules(data);
      } else {
        setError('Gagal memuat jadwal donor');
      }
    } catch (err) {
      console.error('Error fetching schedules:', err);
      setError('Gagal memuat jadwal donor');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (scheduleId, newStatus) => {
    if (!confirm(`Apakah Anda yakin ingin mengubah status menjadi "${newStatus}"?`)) {
      return;
    }

    setProcessingId(scheduleId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/donor-schedules/${scheduleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus
        })
      });

      if (response.ok) {
        await fetchSchedules();
        if (newStatus === 'Selesai') {
          alert('✅ Donasi berhasil dicatat!');
        }
      } else {
        alert('Gagal memperbarui status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Gagal memperbarui status');
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status) => {
    const statusStr = typeof status === 'string' ? status : status?.toString() || '';
    
    if (statusStr === 'Selesai' || statusStr === 'selesai') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
          <CheckCircle className="w-3 h-3" />
          Selesai
        </span>
      );
    } else if (statusStr === 'Siap Donor' || statusStr === 'siap_donor') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
          <Clock className="w-3 h-3" />
          Siap Donor
        </span>
      );
    } else if (statusStr === 'Dibatalkan' || statusStr === 'dibatalkan') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
          <XCircle className="w-3 h-3" />
          Dibatalkan
        </span>
      );
    }
    return (
      <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
        {statusStr}
      </span>
    );
  };

  const getStatusText = (status) => {
    const statusStr = typeof status === 'string' ? status : status?.toString() || '';
    if (statusStr === 'Selesai' || statusStr === 'selesai') return 'Selesai';
    if (statusStr === 'Siap Donor' || statusStr === 'siap_donor') return 'Siap Donor';
    if (statusStr === 'Dibatalkan' || statusStr === 'dibatalkan') return 'Dibatalkan';
    return statusStr;
  };

  // Filter schedules
  const filteredSchedules = schedules.filter(schedule => {
    const statusText = getStatusText(schedule.status);
    const matchesStatus = filterStatus === 'all' || statusText === filterStatus;
    const matchesSearch = searchTerm === '' || 
      schedule.pendonor?.nama?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedDate === 'all') {
      return matchesStatus && matchesSearch;
    }
    
    const scheduleDate = new Date(schedule.tanggal_donor).toDateString();
    return matchesStatus && matchesSearch && scheduleDate === new Date(selectedDate).toDateString();
  });

  // Group by date
  const schedulesByDate = filteredSchedules.reduce((acc, schedule) => {
    const date = new Date(schedule.tanggal_donor).toDateString();
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(schedule);
    return acc;
  }, {});

  // Stats
  const stats = {
    total: schedules.length,
    siapDonor: schedules.filter(s => getStatusText(s.status) === 'Siap Donor').length,
    selesai: schedules.filter(s => getStatusText(s.status) === 'Selesai').length,
    dibatalkan: schedules.filter(s => getStatusText(s.status) === 'Dibatalkan').length
  };

  // Get today's schedules
  const today = new Date().toDateString();
  const todaySchedules = schedules.filter(s => 
    new Date(s.tanggal_donor).toDateString() === today
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat jadwal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Jadwal Donor</h1>
                  <p className="text-sm text-gray-600">Kelola jadwal donor darah</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Jadwal</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Siap Donor</p>
                <p className="text-2xl font-bold text-blue-600">{stats.siapDonor}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Selesai</p>
                <p className="text-2xl font-bold text-green-600">{stats.selesai}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Hari Ini</p>
                <p className="text-2xl font-bold text-purple-600">{todaySchedules.length}</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari Pendonor
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Nama pendonor..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">Semua Status</option>
                <option value="Siap Donor">Siap Donor</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal
              </label>
              <input
                type="date"
                value={selectedDate === 'all' ? '' : selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || 'all')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        </div>

        {/* Schedules List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Daftar Jadwal ({filteredSchedules.length})
              </h2>
              <button
                onClick={fetchSchedules}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Refresh
              </button>
            </div>
          </div>

          {filteredSchedules.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Tidak ada jadwal yang ditemukan</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {Object.entries(schedulesByDate).map(([date, daySchedules]) => (
                <div key={date} className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    {formatDate(daySchedules[0].tanggal_donor)}
                    <span className="ml-3 text-sm font-normal text-gray-500">
                      ({daySchedules.length} jadwal)
                    </span>
                  </h3>
                  
                  <div className="space-y-3">
                    {daySchedules.map((schedule) => {
                      const statusText = getStatusText(schedule.status);
                      const isCompleted = statusText === 'Selesai';
                      const isReady = statusText === 'Siap Donor';
                      
                      return (
                        <div
                          key={schedule.id}
                          className={`border-2 rounded-lg p-4 transition ${
                            isCompleted
                              ? 'bg-green-50 border-green-200'
                              : isReady
                              ? 'bg-blue-50 border-blue-200 hover:border-blue-300'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            {/* Donor Info */}
                            <div className="flex items-start gap-4 flex-1">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                                isCompleted ? 'bg-green-100' : isReady ? 'bg-blue-100' : 'bg-gray-100'
                              }`}>
                                <Users className={`w-6 h-6 ${
                                  isCompleted ? 'text-green-600' : isReady ? 'text-blue-600' : 'text-gray-600'
                                }`} />
                              </div>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-lg font-bold text-gray-900">
                                    {schedule.pendonor?.nama || 'Unknown'}
                                  </h4>
                                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                    {schedule.pendonor?.gol_darah || '-'}
                                  </span>
                                  {getStatusBadge(schedule.status)}
                                </div>
                                
                                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                  <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    <span>{formatTime(schedule.tanggal_donor)}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    <span>{schedule.lokasi}</span>
                                  </div>
                                  {schedule.pendonor?.no_telepon && (
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4" />
                                      <span>{schedule.pendonor.no_telepon}</span>
                                    </div>
                                  )}
                                  {schedule.pendonor?.email && (
                                    <div className="flex items-center gap-2">
                                      <Mail className="w-4 h-4" />
                                      <span>{schedule.pendonor.email}</span>
                                    </div>
                                  )}
                                </div>

                                {schedule.catatan && (
                                  <div className="mt-3 p-2 bg-white rounded border border-gray-200">
                                    <p className="text-sm text-gray-700">
                                      <span className="font-medium">Catatan:</span> {schedule.catatan}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 ml-4">
                              {isReady && (
                                <button
                                  onClick={() => handleUpdateStatus(schedule.id, 'Selesai')}
                                  disabled={processingId === schedule.id}
                                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-2"
                                  title="Tandai sebagai selesai"
                                >
                                  <Check className="w-4 h-4" />
                                  <span className="hidden sm:inline">Selesai</span>
                                </button>
                              )}
                              
                              {isReady && (
                                <button
                                  onClick={() => handleUpdateStatus(schedule.id, 'Dibatalkan')}
                                  disabled={processingId === schedule.id}
                                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 flex items-center gap-2"
                                  title="Batalkan jadwal"
                                >
                                  <X className="w-4 h-4" />
                                  <span className="hidden sm:inline">Batal</span>
                                </button>
                              )}
                              
                              {isCompleted && (
                                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                                  <CheckCircle className="w-5 h-5" />
                                  <span className="font-medium">Donasi Tercatat</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDonorSchedules;
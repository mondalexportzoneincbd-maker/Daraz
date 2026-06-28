import React, { useEffect, useMemo, useState } from 'react';
import axios from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

const defaultVisitorStats = {
  onlineUsers: 0,
  totalVisits: 0,
  todayVisits: 0,
  uniqueVisitors: 0,
};

const Analytics = ({ token }) => {
  const [daily, setDaily] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [visitorStats, setVisitorStats] = useState(defaultVisitorStats);
  const [trafficStats, setTrafficStats] = useState({
    perMinuteTraffic: [],
    topSources: [],
    activeVisitors: 0,
    sessionsLast30Minutes: 0,
  });
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [orderRes, visitorRes, healthRes, trafficRes] = await Promise.all([
        axios.post(`${BACKEND_URL}/api/order/stats`, {}),
        axios.get(`${BACKEND_URL}/api/visitors`),
        axios.get(`${BACKEND_URL}/api/admin/system/health`),
        axios.get(`${BACKEND_URL}/api/admin/system/traffic`),
      ]);

      if (orderRes.data.success) {
        setDaily(orderRes.data.daily);
        setWeekly(orderRes.data.weekly);
        setMonthly(orderRes.data.monthly);
      } else {
        setError(orderRes.data.message);
        toast.error(orderRes.data.message);
      }

      setVisitorStats({
        onlineUsers: visitorRes.data.onlineUsers ?? 0,
        totalVisits: visitorRes.data.totalVisits ?? 0,
        todayVisits: visitorRes.data.todayVisits ?? 0,
        uniqueVisitors: visitorRes.data.uniqueVisitors ?? 0,
      });

      setSystemHealth(healthRes.data?.success ? healthRes.data : null);

      if (trafficRes.data?.success) {
        setTrafficStats({
          perMinuteTraffic: trafficRes.data.perMinuteTraffic ?? [],
          topSources: trafficRes.data.topSources ?? [],
          activeVisitors: trafficRes.data.activeVisitors ?? 0,
          sessionsLast30Minutes: trafficRes.data.sessionsLast30Minutes ?? 0,
        });
      }
    } catch (err) {
      const message = err.message || 'Failed to fetch analytics data';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;

    fetchStats();

    const socket = io(BACKEND_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socket.on('visitorUpdate', (payload = {}) => {
      setVisitorStats((prev) => ({
        ...prev,
        onlineUsers: payload.onlineUsers ?? prev.onlineUsers,
        totalVisits: payload.totalVisits ?? prev.totalVisits,
        todayVisits: payload.todayVisits ?? prev.todayVisits,
        uniqueVisitors: payload.uniqueVisitors ?? prev.uniqueVisitors,
      }));
    });

    const refreshInterval = setInterval(async () => {
      try {
        const [healthRes, trafficRes] = await Promise.all([
          axios.get(`${BACKEND_URL}/api/admin/system/health`),
          axios.get(`${BACKEND_URL}/api/admin/system/traffic`),
        ]);

        if (healthRes.data?.success) {
          setSystemHealth(healthRes.data);
        }
        if (trafficRes.data?.success) {
          setTrafficStats({
            perMinuteTraffic: trafficRes.data.perMinuteTraffic ?? [],
            topSources: trafficRes.data.topSources ?? [],
            activeVisitors: trafficRes.data.activeVisitors ?? 0,
            sessionsLast30Minutes: trafficRes.data.sessionsLast30Minutes ?? 0,
          });
        }
      } catch {
        // Silent periodic refresh failure to avoid toast spam.
      }
    }, 30000);

    return () => {
      clearInterval(refreshInterval);
      socket.disconnect();
    };
  }, [token]);

  const createBarData = (data) => ({
    labels: data.map((d) => d.key),
    datasets: [
      {
        label: 'Orders',
        data: data.map((d) => d.count),
        backgroundColor: 'rgba(99, 102, 241, 0.6)', // Indigo-500
        borderRadius: 6,
      },
    ],
  });

  const trafficLineData = useMemo(() => ({
    labels: trafficStats.perMinuteTraffic.map((point) => point.minute.split(' ')[1]),
    datasets: [
      {
        label: 'Visitors / Minute',
        data: trafficStats.perMinuteTraffic.map((point) => point.visitors),
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.25)',
        fill: true,
        tension: 0.3,
      },
    ],
  }), [trafficStats.perMinuteTraffic]);

  const trafficSourceBar = useMemo(() => ({
    labels: trafficStats.topSources.map((item) => item.source || 'Direct'),
    datasets: [
      {
        label: 'Visits (24h)',
        data: trafficStats.topSources.map((item) => item.visits),
        backgroundColor: 'rgba(34, 197, 94, 0.6)',
        borderRadius: 6,
      },
    ],
  }), [trafficStats.topSources]);

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          precision: 0,
        },
      },
    },
  };

  const MetricCard = ({ title, value, color }) => (
    <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
      <p className="text-sm text-gray-600">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );

  const InfoRow = ({ label, value }) => (
    <div className="p-3 rounded bg-gray-50">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-semibold text-gray-700">{value}</p>
    </div>
  );

  return (
    <div className="px-6 py-10 mx-auto max-w-7xl">
      <h2 className="mb-8 text-3xl font-bold text-center text-gray-800">📊 Admin Analytics & Live Traffic</h2>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
        </div>
      )}

      {error && (
        <div className="p-4 mb-4 text-red-700 bg-red-100 border border-red-400 rounded">
          Error: {error}
          <button
            onClick={fetchStats}
            className="px-3 py-1 ml-4 text-sm text-white bg-blue-500 rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Online Users (Live)" value={visitorStats.onlineUsers} color="text-blue-600" />
            <MetricCard title="Visits Today" value={visitorStats.todayVisits} color="text-violet-600" />
            <MetricCard title="Total Visits" value={visitorStats.totalVisits} color="text-emerald-600" />
            <MetricCard title="Unique Visitors" value={visitorStats.uniqueVisitors} color="text-orange-600" />
          </div>
          <div className="grid grid-cols-1 gap-6 mb-8 xl:grid-cols-3">
            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl xl:col-span-2">
              <h4 className="mb-3 text-lg font-semibold text-gray-700">🚦 Real-Time Traffic (Last 30 Minutes)</h4>
              <p className="mb-4 text-sm text-gray-500">
                Active Visitors: <span className="font-semibold">{trafficStats.activeVisitors}</span> • Sessions in last 30m: <span className="font-semibold">{trafficStats.sessionsLast30Minutes}</span>
              </p>
              <div className="h-72">
                <Line data={trafficLineData} options={barOptions} />
              </div>
            </div>

            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
              <h4 className="mb-4 text-lg font-semibold text-gray-700">🌐 Top Traffic Sources (24h)</h4>
              <div className="h-72">
                <Bar data={trafficSourceBar} options={barOptions} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-8 mb-8 md:grid-cols-2 xl:grid-cols-3">
            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
              <h4 className="mb-4 text-lg font-semibold text-gray-700">📅 Daily (Last 30 Days)</h4>
              <div className="h-72">
                <Bar data={createBarData(daily)} options={barOptions} />
              </div>
            </div>


            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
              <h4 className="mb-4 text-lg font-semibold text-gray-700">🗓️ Weekly (Last 12 Weeks)</h4>
              <div className="h-72">
                <Bar data={createBarData(weekly)} options={barOptions} />
              </div>
            </div>


            <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
              <h4 className="mb-4 text-lg font-semibold text-gray-700">📆 Monthly (Last 12 Months)</h4>
              <div className="h-72">
                <Bar data={createBarData(monthly)} options={barOptions} />
              </div>
            </div>
          </div>
          <div className="p-5 bg-white border border-gray-200 shadow-sm rounded-2xl">
            <h4 className="mb-4 text-lg font-semibold text-gray-700">🛠️ Database & Storage Health</h4>
            {systemHealth ? (
              <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 xl:grid-cols-4">
                <InfoRow label="DB Status" value={systemHealth.database?.status || 'unknown'} />
                <InfoRow label="DB Ping" value={systemHealth.database?.ping ? 'Healthy' : 'Unavailable'} />
                <InfoRow label="DB Data Size" value={`${systemHealth.database?.dataSizeMb ?? 0} MB`} />
                <InfoRow label="DB Storage Size" value={`${systemHealth.database?.storageSizeMb ?? 0} MB`} />
                <InfoRow label="Upload Usage" value={`${systemHealth.storage?.uploadsUsedMb ?? 0} MB`} />
                <InfoRow label="Disk Used" value={`${systemHealth.storage?.fileSystem?.usedMb ?? 0} MB`} />
                <InfoRow label="Disk Free" value={`${systemHealth.storage?.fileSystem?.freeMb ?? 0} MB`} />
                <InfoRow label="Server Uptime" value={`${systemHealth.server?.uptimeSec ?? 0} sec`} />
              </div>
            ) : (
              <p className="text-gray-500">Health data unavailable.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const MetricCard = ({ title, value, color = 'text-gray-800' }) => (
  <div className="p-4 bg-white border border-gray-200 shadow-sm rounded-2xl">
    <p className="text-sm text-gray-500">{title}</p>
    <h3 className={`mt-2 text-2xl font-bold ${color}`}>{value}</h3>
  </div>
);

const InfoRow = ({ label, value }) => (
  <div className="p-3 rounded-lg bg-gray-50">
    <p className="text-xs text-gray-500 uppercase">{label}</p>
    <p className="mt-1 font-semibold text-gray-800">{value}</p>
  </div>
);

export default Analytics;

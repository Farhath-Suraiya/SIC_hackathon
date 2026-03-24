import React, { useEffect, useState } from 'react';
import api, { API_BASE_URL } from '../api/axios';
import { FileText, Download, Calendar, Tag, Search, Info } from 'lucide-react';

interface Report {
  id: number;
  report_type: string;
  description: string;
  file_path: string;
  created_at: string;
}

const ViewReports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get('/reports/');
        setReports(response.data);
      } catch (err) {
        console.error('Failed to fetch reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const filteredReports = reports.filter(r => 
    r.report_type.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getReportUrl = (filePath: string) =>
    `${API_BASE_URL}/${filePath.replace(/\\/g, '/')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Medical Reports</h1>
          <p className="text-gray-500 mt-1">All your diagnostic records in one place</p>
        </div>
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="Search reports..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="text-gray-400 h-10 w-10" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">No reports found</h3>
          <p className="text-gray-500 mt-2 max-w-xs mx-auto">Either you haven't uploaded any reports yet or your search query matches nothing.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <div key={report.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <Tag size={12} /> {report.report_type}
                  </div>
                  <span className="text-gray-400 text-xs flex items-center gap-1">
                    <Calendar size={12} /> {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">Report #{report.id}</h3>
                <p className="text-gray-500 text-sm line-clamp-2 h-10 mb-6 flex items-start gap-1">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  {report.description || 'No description provided for this report.'}
                </p>
                <div className="flex gap-3">
                  <a 
                    href={getReportUrl(report.file_path)}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-600 text-white rounded-xl py-2.5 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
                  >
                    <FileText size={16} /> Open
                  </a>
                  <a 
                    href={getReportUrl(report.file_path)}
                    download
                    className="bg-gray-50 text-gray-600 rounded-xl px-4 py-2.5 font-semibold text-sm flex items-center justify-center hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    <Download size={16} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewReports;

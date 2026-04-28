import { motion } from 'framer-motion';
import {
  Calendar, Download, CheckCircle2
} from 'lucide-react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  Legend, ResponsiveContainer
} from 'recharts';
import { weeklyReports, wardPerformance, preventedCrises } from '../data/mockData';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E1E2E] border border-[#2A2A40] text-[#F0F0F5] rounded-[6px] p-3 text-[12px] shadow-lg">
      <div className="font-semibold text-[#8A8A9A] mb-1.5">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-[2px]" style={{ backgroundColor: p.color }} />
          <span className="text-[#8A8A9A]">{p.name}:</span>
          <span className="font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Reports() {
  const metrics = {
    totalNeeds: 589,
    crisesPrevented: 6,
    volunteersDeployed: 124,
    peopleHelped: 4320,
  };

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#F0F0F5]">Reports</h1>
          <p className="text-[12px] text-[#55556A]">Monthly summary and performance analytics</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-[6px] border border-[#1E1E2E] bg-[#111118] text-[13px]">
            <Calendar className="w-4 h-4 text-[#55556A]" />
            <span className="text-[#8A8A9A]">Jan 2026 — Apr 2026</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => toast.success('PDF report generated and downloading...')} className="flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#6C63FF] text-white text-[13px] font-medium hover:bg-[#5a52d9] transition-colors">
              <Download className="w-4 h-4" /> PDF
            </button>
            <button onClick={() => toast.success('CSV data exported')} className="flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#2A2A40] bg-transparent text-[#8A8A9A] text-[13px] font-medium hover:text-[#F0F0F5] transition-colors">
              <Download className="w-4 h-4" /> CSV
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Needs Recorded', value: metrics.totalNeeds },
          { label: 'Crises Prevented', value: metrics.crisesPrevented },
          { label: 'Volunteers Deployed', value: metrics.volunteersDeployed },
          { label: 'People Helped', value: metrics.peopleHelped.toLocaleString() },
        ].map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-[#111118] border border-[#1E1E2E] rounded-[8px] p-[20px_24px]"
          >
            <div className="text-[11px] text-[#55556A] uppercase tracking-[0.06em] mb-3">{m.label}</div>
            <div className="text-[28px] font-semibold text-[#F0F0F5]">{m.value}</div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-[#111118] rounded-[8px] border border-[#1E1E2E] p-[20px_24px]"
      >
        <h3 className="text-[11px] text-[#55556A] uppercase tracking-[0.08em] font-medium mb-6">Needs Recorded vs Resolved — 12 Weeks</h3>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={weeklyReports}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#55556A' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#55556A' }} tickLine={false} axisLine={false} />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#8A8A9A' }} iconType="circle" />
            <Bar dataKey="recorded" name="Needs Recorded" fill="#2A2A40" radius={[2, 2, 0, 0]} barSize={24} />
            <Line type="monotone" dataKey="resolved" name="Needs Resolved" stroke="#6C63FF" strokeWidth={2} dot={{ r: 4, fill: '#111118', stroke: '#6C63FF', strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#111118] rounded-[8px] border border-[#1E1E2E] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#1E1E2E] bg-[#0A0A0F]">
          <h3 className="text-[11px] text-[#55556A] uppercase tracking-[0.08em] font-medium">Ward Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1E1E2E] bg-[#111118]">
                {['Ward', 'Recorded', 'Resolved', 'Avg Resolution', 'Volunteers', 'Score'].map(h => (
                  <th key={h} className="text-[11px] font-medium text-[#55556A] uppercase tracking-[0.06em] px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {wardPerformance.map((wp, i) => (
                <tr key={i} className="border-b border-[#1E1E2E] bg-[#0A0A0F]">
                  <td className="px-5 py-3 text-[13px] font-medium text-[#F0F0F5]">{wp.ward}</td>
                  <td className="px-5 py-3 text-[13px] text-[#8A8A9A]">{wp.recorded}</td>
                  <td className="px-5 py-3 text-[13px] text-[#8A8A9A]">{wp.resolved}</td>
                  <td className="px-5 py-3 text-[13px] text-[#55556A]">{wp.avgResolutionTime}</td>
                  <td className="px-5 py-3 text-[13px] text-[#8A8A9A]">{wp.volunteersDeployed}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-[#1E1E2E] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${wp.outcomeScore}%`,
                            backgroundColor: wp.outcomeScore >= 85 ? '#4AAF85' : wp.outcomeScore >= 70 ? '#C9A84C' : '#E05555',
                          }}
                        />
                      </div>
                      <span className="text-[12px] font-medium" style={{
                        color: wp.outcomeScore >= 85 ? '#4AAF85' : wp.outcomeScore >= 70 ? '#C9A84C' : '#E05555',
                      }}>
                        {wp.outcomeScore}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-[#111118] rounded-[8px] border border-[#1E1E2E] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#1E1E2E] bg-[#0A0A0F]">
          <h3 className="text-[11px] text-[#55556A] uppercase tracking-[0.08em] font-medium">Cascade Prevention Tracker</h3>
        </div>
        <div className="divide-y divide-[#1E1E2E]">
          {preventedCrises.map((pc) => (
            <div key={pc.id} className="px-5 py-4 hover:bg-[#1E1E2E] transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4AAF85]" />
                  <div>
                    <span className="font-semibold text-[13px] text-[#F0F0F5]">{pc.predictedNeed}</span>
                    <span className="text-[#8A8A9A] text-[12px] ml-2">in {pc.ward}</span>
                  </div>
                </div>
                <span className="text-[11px] text-[#55556A]">{pc.predictedDate}</span>
              </div>
              <p className="text-[13px] text-[#8A8A9A] mb-1.5 ml-6">{pc.intervention}</p>
              <div className="flex items-center gap-4 ml-6">
                <span className="text-[11px] font-medium text-[#4AAF85]">✓ {pc.outcome}</span>
                <span className="text-[11px] text-[#55556A]">{pc.peopleProtected} people protected</span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

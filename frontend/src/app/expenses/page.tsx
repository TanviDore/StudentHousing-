'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { DollarSign, Trash2, PlusCircle, PieChart as ChartIcon, FileText, ChevronRight, Calculator, Check, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface Expense {
  id: string;
  category: 'RENT' | 'FOOD' | 'ELECTRICITY' | 'LAUNDRY' | 'INTERNET' | 'TRAVEL';
  amount: number;
  date: string;
  description?: string;
}

interface MonthlyReport {
  month: string;
  RENT: number;
  FOOD: number;
  ELECTRICITY: number;
  LAUNDRY: number;
  INTERNET: number;
  TRAVEL: number;
}

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];

const ExpenseTrackerPage = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyReport, setMonthlyReport] = useState<MonthlyReport[]>([]);
  const [loading, setLoading] = useState(true);

  // New Expense form
  const [category, setCategory] = useState('FOOD');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Rent Split Calculator state
  const [rent, setRent] = useState('6500');
  const [electricity, setElectricity] = useState('800');
  const [wifi, setWifi] = useState('600');
  const [maintenance, setMaintenance] = useState('500');
  const [roommatesCount, setRoommatesCount] = useState('3');
  const [splitResult, setSplitResult] = useState<{ totalAmount: number; individualShare: number } | null>(null);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = () => {
    setLoading(true);
    apiRequest('/expenses')
      .then((data) => {
        setExpenses(data.expenses);
        setMonthlyReport(data.monthlyReport);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!amount || parseFloat(amount) <= 0) {
      setFormError('Please enter a valid amount.');
      return;
    }

    try {
      await apiRequest('/expenses', 'POST', {
        category,
        amount: parseFloat(amount),
        date: new Date(date),
        description,
      });

      setAmount('');
      setDescription('');
      fetchExpenses(); // Refresh lists and charts
    } catch (err: any) {
      setFormError(err.message || 'Error saving expense.');
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      await apiRequest(`/expenses/${expenseId}`, 'DELETE');
      fetchExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCalculateSplit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/expenses/split', 'POST', {
        rent: parseFloat(rent),
        electricity: parseFloat(electricity || '0'),
        wifi: parseFloat(wifi || '0'),
        maintenance: parseFloat(maintenance || '0'),
        roommatesCount: parseInt(roommatesCount),
      });
      setSplitResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  // Compile data for Pie Chart based on current expense totals
  const getPieChartData = () => {
    const categoriesSum: { [key: string]: number } = {
      RENT: 0,
      FOOD: 0,
      ELECTRICITY: 0,
      LAUNDRY: 0,
      INTERNET: 0,
      TRAVEL: 0,
    };

    expenses.forEach((e) => {
      categoriesSum[e.category] += e.amount;
    });

    return Object.keys(categoriesSum)
      .map((cat) => ({
        name: cat,
        value: categoriesSum[cat],
      }))
      .filter((item) => item.value > 0);
  };

  const pieData = getPieChartData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-[#f0f7ff] text-[#0f172a]">
      <div className="flex items-center space-x-3 mb-8">
        <DollarSign size={32} className="text-indigo-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">Expense Tracker & Splitter</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Keep track of your monthly rent splits and personal budget</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        {/* PERSONAL EXPENSE LOGGER FORM - 4 columns */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleAddExpense}
            className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4"
          >
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <PlusCircle size={16} className="text-indigo-400" />
              <span>Log Personal Expense</span>
            </h3>

            {formError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}

            <div className="text-xs font-semibold text-slate-400 space-y-3">
              <div>
                <label className="block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full bg-transparent"
                >
                  <option value="RENT">Rent</option>
                  <option value="FOOD">Food & Mess</option>
                  <option value="ELECTRICITY">Electricity</option>
                  <option value="LAUNDRY">Laundry</option>
                  <option value="INTERNET">Internet/Wifi</option>
                  <option value="TRAVEL">Travel/Transit</option>
                </select>
              </div>

              <div>
                <label className="block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 1500"
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block mb-1">Description (optional)</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Mess bill June"
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>
            </div>

            <button type="submit" className="w-full glass-btn py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700">
              Save Log Entry
            </button>
          </form>
        </div>

        {/* CHARTS COMPILATION DISPLAY - 8 columns */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Monthly category spend pie chart */}
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between">
            <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
              <ChartIcon size={16} className="text-indigo-400" />
              <span>Category Distribution</span>
            </h3>
            {pieData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-xs text-slate-500 font-medium italic">
                No expense data logged yet.
              </div>
            ) : (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="flex flex-wrap gap-2 justify-center text-[10px] font-bold text-slate-400">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center space-x-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span>{entry.name} (₹{entry.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly total history bar chart */}
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between">
            <h3 className="font-bold text-sm uppercase tracking-wider mb-4 flex items-center space-x-1.5">
              <FileText size={16} className="text-indigo-400" />
              <span>Monthly Category cost history</span>
            </h3>
            {monthlyReport.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-xs text-slate-500 font-medium italic">
                No monthly summaries.
              </div>
            ) : (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyReport}>
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} />
                    <YAxis stroke="#9ca3af" fontSize={10} />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Bar dataKey="FOOD" stackId="a" fill="#f43f5e" />
                    <Bar dataKey="RENT" stackId="a" fill="#6366f1" />
                    <Bar dataKey="ELECTRICITY" stackId="a" fill="#10b981" />
                    <Bar dataKey="INTERNET" stackId="a" fill="#06b6d4" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-[10px] text-slate-500 leading-relaxed text-center font-medium">
              Stacked columns illustrate categorical allocations by billing cycle.
            </p>
          </div>
        </div>
      </div>

      {/* RENT SPLIT CALCULATOR SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6">
          <form
            onSubmit={handleCalculateSplit}
            className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4"
          >
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <Calculator size={16} className="text-indigo-400" />
              <span>Rent Split Calculator</span>
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-400">
              <div>
                <label className="block mb-1">Base rent amount (₹)</label>
                <input
                  type="number"
                  value={rent}
                  onChange={(e) => setRent(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block mb-1">Electricity (₹)</label>
                <input
                  type="number"
                  value={electricity}
                  onChange={(e) => setElectricity(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block mb-1">Wi-Fi (₹)</label>
                <input
                  type="number"
                  value={wifi}
                  onChange={(e) => setWifi(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div>
                <label className="block mb-1">Maintenance (₹)</label>
                <input
                  type="number"
                  value={maintenance}
                  onChange={(e) => setMaintenance(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>

              <div className="col-span-2">
                <label className="block mb-1">Number of Roommates (sharing divisor)</label>
                <input
                  type="number"
                  value={roommatesCount}
                  onChange={(e) => setRoommatesCount(e.target.value)}
                  className="glass-input px-3 py-1.5 w-full text-xs"
                />
              </div>
            </div>

            <button type="submit" className="w-full glass-btn py-2.5 text-xs font-bold">
              Calculate Splits Share
            </button>
          </form>
        </div>

        {/* Calculated result display drawer */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl h-full flex flex-col justify-center space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-center border-b border-slate-800 pb-2">
              Individual Bill Breakdowns
            </h3>
            {splitResult ? (
              <div className="space-y-4 text-center">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Total Bill Sum</p>
                  <p className="text-2xl font-extrabold text-white">₹{splitResult.totalAmount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Individual Roommate Share</p>
                  <p className="text-4xl font-extrabold text-emerald-400">₹{splitResult.individualShare}</p>
                </div>
                <p className="text-[11px] text-slate-500 italic leading-relaxed">
                  * Generated calculations divide total utilities plus base rent evenly among {roommatesCount} roommates.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-medium italic text-center py-10">
                Adjust input parameters and trigger calculations on the left.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* EXPENSE LOGS TABLE */}
      <div className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 mt-8 shadow-xl">
        <h3 className="font-bold text-sm uppercase tracking-wider mb-4">Log Expense History</h3>
        {loading ? (
          <p className="text-xs text-slate-400">Loading history logs...</p>
        ) : expenses.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No logged expenses.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3">Date</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-900/10 transition">
                    <td className="py-3">{new Date(exp.date).toLocaleDateString()}</td>
                    <td>
                      <span className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-bold uppercase text-[9px]">
                        {exp.category}
                      </span>
                    </td>
                    <td className="font-bold text-slate-950 dark:text-white">₹{exp.amount}</td>
                    <td>{exp.description || '—'}</td>
                    <td className="text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-rose-400 hover:text-rose-300 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseTrackerPage;

import { useFinance } from '../context/FinanceContext';
import {
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { motion } from 'framer-motion';
import SkeletonLoader from '../components/SkeletonLoader';
import { FaLightbulb, FaSync } from 'react-icons/fa';
import './Analytics.css';

const MotionDiv = motion.div;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
};

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const renderCustomLabel = ({ percent, name, x, y, textAnchor }) => {
  return (
    <text x={x} y={y} fill="#4b5563" textAnchor={textAnchor} dominantBaseline="central" fontSize={11}>
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const Analytics = () => {
  const { transactions, formatAmount, isAppLoading } = useFinance();

  // 1. Pie Chart: Spending by category
  const expenses = transactions.filter(t => t.type?.toLowerCase() === 'expense');
  const categoryDataRaw = expenses.reduce((acc, curr) => {
    const cat = curr.category || 'Other';
    acc[cat] = (acc[cat] || 0) + Number(curr.amount);
    return acc;
  }, {});
  
  const categoryData = Object.keys(categoryDataRaw).map(key => ({
    name: key,
    value: categoryDataRaw[key]
  })).sort((a, b) => b.value - a.value);

  // 2. Line Chart: Monthly spending trend
  const monthlyDataRaw = transactions.reduce((acc, curr) => {
    if (!curr.date || !curr.type) return acc;
    const month = new Date(curr.date).toISOString().slice(0, 7); // YYYY-MM Format
    if (!acc[month]) acc[month] = { month, Income: 0, Expense: 0 };
    
    // Normalize type to match uppercase expected keys for the charts
    const typeKey = curr.type.toLowerCase() === 'income' ? 'Income' : 'Expense';
    acc[month][typeKey] += Number(curr.amount);
    return acc;
  }, {});
  
  const monthlyData = Object.values(monthlyDataRaw).sort((a, b) => a.month.localeCompare(b.month));

  // 3. Bar Chart: Income vs Expense (Total)
  const totalIncome = transactions
    .filter(t => t.type?.toLowerCase() === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
    
  const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const incomeExpenseData = [
    { name: 'Total', Income: totalIncome, Expense: totalExpense }
  ];

  // 3.5. 3-Day Net Profit/Loss Histogram
  const getLocalDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const last3Days = Array.from({length: 3}, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (2 - i));
    return getLocalDateStr(d);
  });
  
  const dailyNetFlowRaw = last3Days.reduce((acc, date) => {
    acc[date] = { date, Income: 0, Expense: 0 };
    return acc;
  }, {});

  transactions.forEach(t => {
    if (!t.date || !t.type) return;
    // Normalize transaction date to local YYYY-MM-DD
    const txDate = new Date(t.date);
    const txDateStr = getLocalDateStr(txDate);
    if (dailyNetFlowRaw[txDateStr]) {
      const typeKey = t.type.toLowerCase() === 'income' ? 'Income' : 'Expense';
      dailyNetFlowRaw[txDateStr][typeKey] += Number(t.amount);
    }
  });

  const threeDayNetData = last3Days.map(dateStr => {
    const data = dailyNetFlowRaw[dateStr];
    const net = data.Income - data.Expense;
    const [y, m, d] = dateStr.split('-');
    const localD = new Date(y, m - 1, d);
    return {
      displayDate: `${String(localD.getDate()).padStart(2, '0')}/${String(localD.getMonth() + 1).padStart(2, '0')}`,
      Net: net,
      fullDate: localD.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };
  });

  // 4. Smart Spending Insights (Compute)
  let topCategory = 'None';
  if (categoryData.length > 0) {
    topCategory = categoryData[0].name;
  }
  const isSpendingHigh = totalExpense > totalIncome;
  
  // 5. Subscription Detection View
  const activeSubscriptions = transactions.filter(t => t.recurring);

  if (isAppLoading) {
    return (
      <div className="analytics-container">
        <div className="analytics-header">
          <h2>Analytics Dashboard</h2>
          <p>Processing analytics data...</p>
        </div>
        <div className="charts-grid">
          <SkeletonLoader type="chart" />
          <SkeletonLoader type="chart" />
          <SkeletonLoader type="chart" />
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <MotionDiv 
        className="analytics-container empty-analytics"
        initial={{opacity: 0}} animate={{opacity: 1}}
      >
        <h2>Analytics Dashboard</h2>
        <div className="empty-message">
          <p>No data available to generate charts. Start adding transactions first!</p>
        </div>
      </MotionDiv>
    );
  }

  return (
    <MotionDiv 
      className="analytics-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <MotionDiv className="analytics-header" variants={itemVariants}>
        <h2>Analytics Dashboard</h2>
        <p>Deep dive into your spending habits and financial trends.</p>
      </MotionDiv>

      <MotionDiv className="charts-grid" variants={containerVariants}>
        {/* Pie Chart */}
        <MotionDiv className="chart-card" variants={itemVariants}>
          <h3>Spending by Category</h3>
          <div className="chart-wrapper">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                    label={renderCustomLabel}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatAmount(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data-text">No expenses found.</p>
            )}
          </div>
        </MotionDiv>

        {/* Bar Chart */}
        <MotionDiv className="chart-card" variants={itemVariants}>
          <h3>Income vs Expense</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={incomeExpenseData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(val) => formatAmount(val)} width={85} />
                <Tooltip formatter={(value) => formatAmount(value)} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Legend />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={60} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </MotionDiv>

        {/* 3-Day Net Profit/Loss Histogram */}
        <MotionDiv className="chart-card" variants={itemVariants}>
          <h3>3-Day Net Profit/Loss</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={threeDayNetData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="displayDate" />
                <YAxis tickFormatter={(val) => formatAmount(val)} width={85} />
                <Tooltip 
                  formatter={(value) => formatAmount(value)} 
                  labelFormatter={(label, entries) => entries.length > 0 ? entries[0].payload.fullDate : label}
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
                />
                <Bar dataKey="Net" radius={[4, 4, 0, 0]}>
                  {threeDayNetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.Net >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </MotionDiv>

        {/* Line Chart */}
        <MotionDiv className="chart-card full-width" variants={itemVariants}>
          <h3>Monthly Cash Flow Trend</h3>
          <div className="chart-wrapper">
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(val) => formatAmount(val)} width={85} />
                  <Tooltip formatter={(value) => formatAmount(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={3} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data-text">Not enough timeline data.</p>
            )}
          </div>
        </MotionDiv>
      </MotionDiv>

      <MotionDiv className="charts-grid" style={{marginTop: '2rem'}} variants={containerVariants}>
        {/* Insights Panel */}
        <MotionDiv className="chart-card" variants={itemVariants}>
          <h3 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center'}}><FaLightbulb color="#f59e0b" /> Smart Insights</h3>
          <ul style={{listStyle: 'none', padding: 0, margin: '1rem 0', display: 'flex', flexDirection: 'column', gap: '1rem', color: '#4b5563', lineHeight: '1.5'}}>
            <li style={{background: '#f3f4f6', padding: '1rem', borderRadius: '8px'}}>
              <strong>Top Expense Category:</strong> Your highest combined spending is in <strong>{topCategory}</strong>. Focus on cutting costs here to maximize savings.
            </li>
            <li style={{background: '#f3f4f6', padding: '1rem', borderRadius: '8px', borderLeft: `4px solid ${isSpendingHigh ? '#ef4444' : '#10b981'}`}}>
              <strong>Cash Flow Warning:</strong> {
                isSpendingHigh 
                ? "You are currently spending more money than you are bringing in. Review your recurring expenses!" 
                : "Great job! Your total income outweighs your total expenses yielding a net positive cash flow."
              }
            </li>
          </ul>
        </MotionDiv>

        {/* Subscriptions Panel */}
        <MotionDiv className="chart-card" variants={itemVariants}>
          <h3 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center'}}><FaSync color="#4f46e5" /> Active Subscriptions</h3>
          <div style={{marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
            {activeSubscriptions.length === 0 ? (
               <p className="no-data-text" style={{textAlign: 'center'}}>No automated subscriptions detected mapping to your account.</p>
            ) : (
               activeSubscriptions.map(sub => (
                 <div key={sub.id} style={{display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0'}}>
                   <span style={{fontWeight: 600, color: '#334155'}}>{sub.title}</span>
                   <span style={{color: '#64748b'}}>Autocharges monthly</span>
                 </div>
               ))
            )}
          </div>
        </MotionDiv>
      </MotionDiv>
    </MotionDiv>
  );
};

export default Analytics;

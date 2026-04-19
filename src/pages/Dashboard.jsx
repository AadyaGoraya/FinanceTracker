import { useFinance } from '../context/FinanceContext';
import TransactionItem from '../components/transactions/TransactionItem';
import SkeletonLoader from '../components/SkeletonLoader';
import NewsWidget from '../components/NewsWidget';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Dashboard.css';

const MotionDiv = motion.div;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } }
};

const Dashboard = () => {
  const { transactions, deleteTransaction, formatAmount, isAppLoading } = useFinance();

  const totalIncome = transactions
    .filter(t => t.type?.toLowerCase() === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type?.toLowerCase() === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netBalance = totalIncome - totalExpenses;

  // Recent transactions (top 5) sorted strictly by date descending
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (isAppLoading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h2>Financial Overview</h2>
          <p>Loading your data...</p>
        </div>
        <div className="dashboard-summary-cards">
          <SkeletonLoader type="card" />
          <SkeletonLoader type="card" />
          <SkeletonLoader type="card" />
        </div>
        <div className="dashboard-recent-section">
          <h3>Recent Transactions</h3>
          <SkeletonLoader type="list-item" />
          <SkeletonLoader type="list-item" />
          <SkeletonLoader type="list-item" />
        </div>
      </div>
    );
  }

  return (
    <MotionDiv 
      className="dashboard-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <MotionDiv className="dashboard-header" variants={itemVariants}>
        <h2>Financial Overview</h2>
        <p>A quick snapshot of your personal finances.</p>
      </MotionDiv>

      <MotionDiv className="dashboard-summary-cards" variants={containerVariants}>
        <MotionDiv className="summary-card balance-card" variants={itemVariants}>
          <h3>Net Balance</h3>
          <p className={`amount ${netBalance >= 0 ? 'positive' : 'negative'}`}>
            {formatAmount(netBalance)}
          </p>
        </MotionDiv>
        <MotionDiv className="summary-card income-card" variants={itemVariants}>
          <h3>Total Income</h3>
          <p className="amount positive">{formatAmount(totalIncome)}</p>
        </MotionDiv>
        <MotionDiv className="summary-card expense-card" variants={itemVariants}>
          <h3>Total Expenses</h3>
          <p className="amount negative">{formatAmount(totalExpenses)}</p>
        </MotionDiv>
      </MotionDiv>

      <MotionDiv className="dashboard-recent-section" variants={itemVariants}>
        <div className="section-header">
          <h3>Recent Transactions</h3>
          <Link to="/transactions" className="view-all-link">View All</Link>
        </div>
        
        <div className="recent-transactions-list">
          {recentTransactions.length === 0 ? (
            <div className="empty-recent">
              <p>No transactions yet. Start adding some!</p>
              <Link to="/transactions/new" className="add-btn">Add Transaction</Link>
            </div>
          ) : (
            recentTransactions.map(transaction => (
              <MotionDiv key={transaction.id} variants={itemVariants}>
                <TransactionItem 
                  transaction={transaction} 
                  onDelete={deleteTransaction} 
                />
              </MotionDiv>
            ))
          )}
        </div>
      </MotionDiv>

      <MotionDiv variants={itemVariants}>
        <NewsWidget />
      </MotionDiv>
    </MotionDiv>
  );
};

export default Dashboard;

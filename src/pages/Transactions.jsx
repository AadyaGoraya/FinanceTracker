import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import TransactionItem from '../components/transactions/TransactionItem';
import EmptyState from '../components/transactions/EmptyState';
import SkeletonLoader from '../components/SkeletonLoader';
import useDebounce from '../hooks/useDebounce';
import { motion } from 'framer-motion';
import { FaFileCsv } from 'react-icons/fa';
import './Transactions.css';

const MotionDiv = motion.div;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.3 } }
};

const Transactions = () => {
  const { transactions, deleteTransaction, isAppLoading } = useFinance();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 300);

  const [filters, setFilters] = useState({
    category: 'All',
    type: 'All',
    startDate: '',
    endDate: ''
  });

  const [sortConfig, setSortConfig] = useState({
    key: 'date',
    direction: 'desc'
  });

  const categories = ['Salary', 'Food', 'Travel', 'Rent', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Subscriptions', 'Other'];

  const filteredTransactions = transactions.filter((transaction) => {
    // Search match
    let searchMatch = true;
    if (debouncedQuery) {
      const lowerQuery = debouncedQuery.toLowerCase();
      const titleMatch = transaction.title?.toLowerCase().includes(lowerQuery);
      const notesMatch = transaction.notes?.toLowerCase().includes(lowerQuery);
      searchMatch = titleMatch || notesMatch;
    }

    // Filter match
    const categoryMatch = filters.category === 'All' || transaction.category === filters.category;
    const typeMatch = filters.type === 'All' || transaction.type?.toLowerCase() === filters.type.toLowerCase();
    
    let startMatch = true;
    let endMatch = true;
    if (transaction.date) {
      const txDate = new Date(transaction.date);
      if (filters.startDate) startMatch = txDate >= new Date(filters.startDate);
      if (filters.endDate) endMatch = txDate <= new Date(filters.endDate);
    }

    return searchMatch && categoryMatch && typeMatch && startMatch && endMatch;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let comparison = 0;
    if (sortConfig.key === 'date') {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      comparison = dateA - dateB;
    } else if (sortConfig.key === 'amount') {
      comparison = Number(a.amount) - Number(b.amount);
    } else if (sortConfig.key === 'category') {
      comparison = (a.category || '').localeCompare(b.category || '');
    }
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ category: 'All', type: 'All', startDate: '', endDate: '' });
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Amount', 'Type', 'Category', 'Date', 'Recurring', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...sortedTransactions.map(t => [
        t.id,
        `"${t.title?.replace(/"/g, '""') || ''}"`,
        t.amount,
        t.type,
        t.category,
        new Date(t.date).toLocaleDateString(),
        t.recurring ? 'Yes' : 'No',
        `"${t.notes?.replace(/"/g, '""') || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'transactions_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <h2>Transactions History</h2>
        <p>Review and manage all your past incomes and expenses.</p>
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search by title or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{flex: 1}}
          />
          <button onClick={exportToCSV} className="btn-primary" style={{backgroundColor: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap'}}>
            <FaFileCsv /> Export CSV
          </button>
        </div>
        
        <div className="filters-container">
          <div className="filter-group">
            <label>Type</label>
            <select name="type" value={filters.type} onChange={handleFilterChange}>
              <option value="All">All Types</option>
              <option value="Income">Income</option>
              <option value="Expense">Expense</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Category</label>
            <select name="category" value={filters.category} onChange={handleFilterChange}>
              <option value="All">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>From</label>
            <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
          </div>
          <div className="filter-group">
            <label>To</label>
            <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
          </div>
          <div className="filter-group">
            <label>Sort By</label>
            <div className="sort-controls">
              <select 
                value={sortConfig.key} 
                onChange={(e) => setSortConfig(prev => ({ ...prev, key: e.target.value }))}
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="category">Category</option>
              </select>
              <button 
                className="sort-direction-btn" 
                onClick={() => setSortConfig(prev => ({ ...prev, direction: prev.direction === 'asc' ? 'desc' : 'asc' }))}
                title={sortConfig.direction === 'asc' ? 'Ascending' : 'Descending'}
              >
                {sortConfig.direction === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
          {(filters.category !== 'All' || filters.type !== 'All' || filters.startDate || filters.endDate) && (
            <button className="clear-filters-btn" onClick={clearFilters}>Clear</button>
          )}
        </div>
      </div>

      <MotionDiv 
        className="transactions-list"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {isAppLoading ? (
          <>
            <SkeletonLoader type="list-item" />
            <SkeletonLoader type="list-item" />
            <SkeletonLoader type="list-item" />
            <SkeletonLoader type="list-item" />
          </>
        ) : sortedTransactions.length === 0 ? (
          debouncedQuery ? (
            <div className="empty-state">
              <h3>No results found</h3>
              <p>No transactions match your search "{debouncedQuery}".</p>
            </div>
          ) : (
            <EmptyState />
          )
        ) : (
          sortedTransactions.map(transaction => (
            <MotionDiv key={transaction.id} variants={itemVariants}>
              <TransactionItem 
                transaction={transaction} 
                onDelete={deleteTransaction} 
              />
            </MotionDiv>
          ))
        )}
      </MotionDiv>
    </div>
  );
};

export default Transactions;

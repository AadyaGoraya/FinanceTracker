import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import './Budget.css';

const Budget = () => {
  const { transactions, monthlyBudget, updateBudget, formatAmount } = useFinance();
  const [budgetInput, setBudgetInput] = useState(monthlyBudget || '');

  // Calculate expenses
  const totalExpenses = transactions
    .filter(t => t.type?.toLowerCase() === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const remainingBudget = monthlyBudget - totalExpenses;
  const percentageUsed = monthlyBudget > 0 ? (totalExpenses / monthlyBudget) * 100 : 0;
  const isOverBudget = remainingBudget < 0;

  const handleUpdateBudget = (e) => {
    e.preventDefault();
    if (budgetInput !== '') {
      updateBudget(Number(budgetInput));
    }
  };

  return (
    <div className="budget-container">
      <div className="budget-header">
        <h2>Budget Tracking</h2>
        <p>Set a monthly budget and monitor your expenses.</p>
      </div>

      <div className="budget-card setup-card">
        <h3>Configure Monthly Budget</h3>
        <form onSubmit={handleUpdateBudget} className="budget-form">
          <input
            type="number"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="Enter budget amount"
            min="0"
            required
            className="budget-input"
          />
          <button type="submit" className="budget-btn">Set Budget</button>
        </form>
      </div>

      <div className="budget-card summary-card">
        <h3>Budget Overview</h3>
        <div className="budget-stats">
          <div className="stat-item">
            <span className="stat-label">Budget</span>
            <span className="stat-value">{formatAmount(monthlyBudget)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Expenses</span>
            <span className="stat-value expense-text">-{formatAmount(totalExpenses)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Remaining</span>
            <span className={`stat-value ${isOverBudget ? 'over-text' : 'income-text'}`}>
              {formatAmount(remainingBudget)}
            </span>
          </div>
        </div>

        <div className="progress-container">
          <div className="progress-bar-bg">
            <div 
              className={`progress-bar-fill ${isOverBudget ? 'over-budget' : ''}`}
              style={{ width: `${Math.min(percentageUsed, 100)}%` }}
            ></div>
          </div>
          <div className="progress-labels">
            <span>{percentageUsed.toFixed(1)}% Used</span>
            {isOverBudget && <span className="over-text">Over Budget!</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budget;

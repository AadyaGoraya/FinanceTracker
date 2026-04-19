import { FaTrash, FaSync } from 'react-icons/fa';
import { useFinance } from '../../context/FinanceContext';

const TransactionItem = ({ transaction, onDelete }) => {
  const { formatAmount } = useFinance();
  const isIncome = transaction.type?.toLowerCase() === 'income';
  
  return (
    <div className={`transaction-item ${isIncome ? 'income' : 'expense'}`}>
      <div className="item-info">
        <h4>
          {transaction.title}
          {transaction.recurring && (
            <span className="recurring-badge" title="Recurring Transaction">
              <FaSync />
            </span>
          )}
        </h4>
        <span className="item-category">{transaction.category}</span>
        <span className="item-date">{new Date(transaction.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
      </div>
      <div className="item-actions">
        <div className="item-amount">
          {isIncome ? '+' : '-'}{formatAmount(transaction.amount)}
        </div>
        <button onClick={() => onDelete(transaction.id)} className="action-btn delete-btn" title="Delete">
          <FaTrash />
        </button>
      </div>
    </div>
  );
};

export default TransactionItem;

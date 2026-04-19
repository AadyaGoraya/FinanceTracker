import { FaInbox } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const EmptyState = () => {
  return (
    <div className="empty-state">
      <FaInbox size={48} color="#cbd5e1" />
      <h3>No transactions found</h3>
      <p>You haven't added any transactions yet. Get started by tracking your first income or expense.</p>
      <Link to="/transactions/new" className="btn-primary" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
        Add Transaction
      </Link>
    </div>
  );
};

export default EmptyState;

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useFinance } from '../context/FinanceContext';
import './TransactionForm.css';

// 1. Validation Logic
const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  amount: yup.number()
    .transform((value) => (isNaN(value) ? undefined : value))
    .required('Amount is required')
    .positive('Amount must be a positive number'),
  category: yup.string().required('Category is required'),
  type: yup.string().oneOf(['income', 'expense']).required('Type is required'),
  date: yup.date().required('Date is required').typeError('Please enter a valid date'),
  notes: yup.string().max(250, 'Max 250 characters allowed'),
  recurring: yup.boolean(),
});

const defaultValues = {
  title: '',
  amount: '',
  category: '',
  type: 'expense',
  date: new Date().toISOString().split('T')[0], // pre-fill yyyy-mm-dd format
  notes: '',
  recurring: false,
};

const TransactionForm = () => {
  const { addTransaction } = useFinance();
  const navigate = useNavigate();

  // 2. Form Structure Definition
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  });

  // 3. Submission Flow
  const onSubmit = (data) => {
    try {
      // NOTE: UUID generation and createdAt tagging automatically happens inside our Context's addTransaction!
      addTransaction({
        ...data,
        date: data.date.toISOString(), // convert Data obj to string to avoid serialization issues
      });
      
      toast.success('Transaction added successfully!');
      reset();
      navigate('/transactions');
    } catch {
      toast.error('Failed to add transaction.');
    }
  };

  return (
    <div className="form-container">
      <h2>Add New Transaction</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="transaction-form">
        
        <div className="form-group">
          <label>Title</label>
          <input type="text" {...register('title')} placeholder="e.g. Groceries" />
          <span className="error-message">{errors.title?.message}</span>
        </div>

        <div className="form-group row">
          <div className="form-group-half">
            <label>Amount</label>
            <input type="number" step="0.01" {...register('amount')} placeholder="0.00" />
            <span className="error-message">{errors.amount?.message}</span>
          </div>

          <div className="form-group-half">
            <label>Type</label>
            <select {...register('type')}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <span className="error-message">{errors.type?.message}</span>
          </div>
        </div>

        <div className="form-group row">
          <div className="form-group-half">
            <label>Category</label>
            <select {...register('category')}>
              <option value="">Select Category</option>
              <option value="Salary">Salary</option>
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Rent">Rent</option>
              <option value="Shopping">Shopping</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Health">Health</option>
              <option value="Utilities">Utilities</option>
              <option value="Subscriptions">Subscriptions</option>
              <option value="Other">Other</option>
            </select>
            <span className="error-message">{errors.category?.message}</span>
          </div>

          <div className="form-group-half">
            <label>Date</label>
            <input type="date" {...register('date')} />
            <span className="error-message">{errors.date?.message}</span>
          </div>
        </div>

        <div className="form-group checkbox-group">
          <input type="checkbox" id="recurring" {...register('recurring')} />
          <label htmlFor="recurring">Is this a recurring transaction?</label>
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea {...register('notes')} placeholder="Optional details..." rows="3"></textarea>
          <span className="error-message">{errors.notes?.message}</span>
        </div>

        <button type="submit" className="submit-btn" style={{backgroundColor: '#6366f1'}}>Save Transaction</button>
      </form>
    </div>
  );
};

export default TransactionForm;

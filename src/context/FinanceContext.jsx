/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import useCurrency from '../hooks/useCurrency';

const FinanceContext = createContext();

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};

export const FinanceProvider = ({ children }) => {
  // Initialize state with localStorage logic
  const [transactions, setTransactions] = useState(() => {
    try {
      const localData = localStorage.getItem('finance_transactions');
      return localData ? JSON.parse(localData) : [];
    } catch (error) {
      console.error("Failed to parse local transactions", error);
      return [];
    }
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const localBudget = localStorage.getItem('finance_budget');
    return localBudget ? Number(localBudget) : 0;
  });

  const [targetCurrency, setTargetCurrency] = useState(() => {
    return localStorage.getItem('finance_currency') || 'INR';
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('finance_theme') || 'light';
  });

  const { convert, availableCurrencies, loading: currencyLoading } = useCurrency('INR');

  const [isAppLoading, setIsAppLoading] = useState(true);

  // Artificial 500ms UX delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAppLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const formatAmount = useCallback((amount) => {
    const converted = convert(Number(amount), targetCurrency);
    return new Intl.NumberFormat(targetCurrency === 'INR' ? 'en-IN' : 'en-US', { 
      style: 'currency', 
      currency: targetCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(converted);
  }, [convert, targetCurrency]);

  // Persist transactions to localStorage efficiently
  useEffect(() => {
    localStorage.setItem('finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Persist budget
  useEffect(() => {
    localStorage.setItem('finance_budget', monthlyBudget.toString());
  }, [monthlyBudget]);

  // Persist currency preference
  useEffect(() => {
    localStorage.setItem('finance_currency', targetCurrency);
  }, [targetCurrency]);

  // Handle Theme switching DOM manipulation
  useEffect(() => {
    localStorage.setItem('finance_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Simulate Recurring Transactions Generation
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setTransactions(prevTransactions => {
        if (prevTransactions.length === 0) return prevTransactions;

        let hasNew = false;
        const newTransactions = [];
        const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
        const now = new Date().getTime();

        const updatedState = prevTransactions.map(t => {
          if (t.recurring) {
            // Track when it was last charged or fallback to absolute creation date
            const lastProc = t.lastProcessed ? new Date(t.lastProcessed).getTime() : new Date(t.date).getTime();
            if (now - lastProc >= oneMonthMs) {
              hasNew = true;
              newTransactions.push({
                ...t,
                id: uuidv4(),
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                lastProcessed: new Date().toISOString(),
              });
              return { ...t, lastProcessed: new Date().toISOString() };
            }
          }
          return t;
        });

        if (hasNew) {
          return [...newTransactions, ...updatedState];
        }
        return prevTransactions;
      });
    }, 0);

    return () => clearTimeout(timeoutId);
  }, []); // Only boot on initial mount

  // Action: Add new transaction
  const addTransaction = useCallback((transaction) => {
    setTransactions((prev) => [
      {
        ...transaction,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  // Action: Delete transaction by ID
  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter(t => t.id !== id));
  }, []);

  // Action: Update existing transaction
  const updateTransaction = useCallback((id, updatedData) => {
    setTransactions((prev) => 
      prev.map(t => (t.id === id ? { ...t, ...updatedData, updatedAt: new Date().toISOString() } : t))
    );
  }, []);

  // Action: Set global monthly budget
  const updateBudget = useCallback((newBudget) => {
    setMonthlyBudget(newBudget);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders of consuming components
  const value = useMemo(() => ({
    transactions,
    monthlyBudget,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    updateBudget,
    targetCurrency,
    setTargetCurrency,
    availableCurrencies,
    formatAmount,
    currencyLoading,
    isAppLoading,
    theme,
    setTheme
  }), [transactions, monthlyBudget, addTransaction, deleteTransaction, updateTransaction, updateBudget, targetCurrency, availableCurrencies, formatAmount, currencyLoading, isAppLoading, theme]);

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  );
};

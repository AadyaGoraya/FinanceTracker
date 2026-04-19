import { NavLink } from 'react-router-dom';
import { FaWallet, FaChartPie, FaList, FaPlus, FaMoneyCheckAlt, FaGlobe, FaSun, FaMoon } from 'react-icons/fa';
import { useFinance } from '../context/FinanceContext';
import './Navbar.css';

const Navbar = () => {
  const { targetCurrency, setTargetCurrency, availableCurrencies, theme, setTheme } = useFinance();
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <FaWallet className="brand-icon" />
        <span>FinTrack</span>
      </div>
      <ul className="navbar-links">
        <li>
          <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <FaChartPie /> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/transactions" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <FaList /> Transactions
          </NavLink>
        </li>
        <li>
          <NavLink to="/budget" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <FaMoneyCheckAlt /> Budget
          </NavLink>
        </li>
        <li>
          <NavLink to="/analytics" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
            <FaChartPie /> Analytics
          </NavLink>
        </li>
      </ul>
      <div className="navbar-actions">
        {availableCurrencies && availableCurrencies.length > 0 && (
          <div className="currency-selector-wrapper">
            <FaGlobe />
            <select 
              className="currency-select"
              value={targetCurrency} 
              onChange={e => setTargetCurrency(e.target.value)}
            >
              {availableCurrencies.map(curr => <option key={curr} value={curr}>{curr}</option>)}
            </select>
          </div>
        )}
        <button 
          className="theme-toggle-btn"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} 
          title="Toggle Dark Mode"
        >
          {theme === 'light' ? <FaMoon /> : <FaSun />}
        </button>
        <NavLink to="/transactions/new" className="btn-primary">
          <FaPlus /> <span className="btn-text">New Transaction</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default Navbar;

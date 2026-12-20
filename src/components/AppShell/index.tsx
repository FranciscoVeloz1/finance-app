import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AddPurchaseDialog } from '../AddPurchaseDialog';
import { Button } from '../Button';
import { useSession } from '../../hooks/useSession';
import styles from './AppShell.module.css';

function navLinkClass(isActive: boolean): string {
  return isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;
}

export function AppShell() {
  const { user, signOut } = useSession();
  const [isAddOpen, setIsAddOpen] = useState(false);

  function openAddPurchase() {
    setIsAddOpen(true);
  }

  function closeAddPurchase() {
    setIsAddOpen(false);
  }

  return (
    <div className={styles.shell}>
      <header className={styles.band}>
        <div className={styles.bandInner}>
          <Link to="/" className={styles.brand}>
            Finance
          </Link>
          <div className={styles.account}>
            <span className={styles.userName}>{user?.name}</span>
            <button type="button" className={styles.signOut} onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <nav className={styles.bar} aria-label="Main">
        <div className={styles.barInner}>
          <NavLink
            to="/periods"
            className={({ isActive }) => {
              return navLinkClass(isActive);
            }}
          >
            Periods
          </NavLink>
          <NavLink
            to="/categories"
            className={({ isActive }) => {
              return navLinkClass(isActive);
            }}
          >
            Categories
          </NavLink>
          <NavLink
            to="/templates"
            className={({ isActive }) => {
              return navLinkClass(isActive);
            }}
          >
            Templates
          </NavLink>
          <div className={styles.addSlot}>
            <Button variant="primary" block onClick={openAddPurchase}>
              Add purchase
            </Button>
          </div>
        </div>
      </nav>

      <main className={styles.main}>
        <Outlet />
      </main>

      <AddPurchaseDialog isOpen={isAddOpen} onClose={closeAddPurchase} />
    </div>
  );
}

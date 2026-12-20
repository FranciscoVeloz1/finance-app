import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { PurchaseGroupList } from '../../components/PurchaseGroupList';
import { RemainingBox } from '../../components/RemainingBox';
import { Tag } from '../../components/Tag';
import { useCurrentPeriodPurchases } from '../../hooks/useCurrentPeriod';
import { useJustLogged } from '../../hooks/useJustLogged';
import { formatPeriodRange } from '../../utils/dateTime';
import { describeRequestError } from '../../utils/describeRequestError';
import { formatAmount } from '../../utils/money';
import { clearJustLogged } from '../../utils/justLogged';
import styles from './HomePage.module.css';

export function HomePage() {
  const currentQuery = useCurrentPeriodPurchases();
  const newPurchaseId = useJustLogged();
  const data = currentQuery.data;

  useEffect(() => {
    return () => {
      clearJustLogged();
    };
  }, []);

  if (currentQuery.isError) {
    return (
      <div className={styles.page}>
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(currentQuery.error, 'Could not load your ledger. Try again.')}
        </Notice>
      </div>
    );
  }

  if (data === undefined) {
    return (
      <div className={styles.page}>
        <p role="status" className={styles.status}>
          Loading your ledger…
        </p>
      </div>
    );
  }

  const { period, groups } = data;

  if (period === null) {
    return (
      <section className={styles.page} aria-labelledby="home-title">
        <h1 id="home-title" className={styles.title}>
          Ledger
        </h1>
        <p className={styles.empty}>No active period right now. Start one with a budget and an end date.</p>
        <div className={styles.links}>
          <ButtonLink to="/periods/new">Start a period</ButtonLink>
          <ButtonLink to="/periods" variant="secondary">
            All periods
          </ButtonLink>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page} aria-labelledby="home-title">
      <header className={styles.head}>
        <div className={styles.titleRow}>
          <h1 id="home-title" className={styles.title}>
            {period.periodName}
          </h1>
          <Tag tone="current">Current</Tag>
        </div>
        <p className={styles.range}>{formatPeriodRange(period.reportPeriodBegin, period.reportPeriodEnd)}</p>
      </header>

      <RemainingBox period={period} showSetLink />

      <section className={styles.byAccount} aria-labelledby="by-account-title">
        <h2 id="by-account-title" className={styles.sectionTitle}>
          Purchases by account
        </h2>
        <PurchaseGroupList
          periodId={period.id}
          groups={groups}
          newPurchaseId={newPurchaseId}
          canClear={!period.archived}
          canEdit={!period.archived}
        />
      </section>

      {period.allocation.exceedsBudget && (
        <Notice tone="notice" label="Allocation" role="status">
          Account balances add up to {formatAmount(period.allocation.accountBalanceSum)}, more than this period’s
          budget of {formatAmount(period.periodBudget)}. You can keep adding accounts.
        </Notice>
      )}

      <div className={styles.links}>
        <ButtonLink to={`/periods/${period.id}`} variant="secondary">
          Manage this period
        </ButtonLink>
        <Link to="/periods" className={styles.allPeriods}>
          All periods
        </Link>
      </div>
    </section>
  );
}

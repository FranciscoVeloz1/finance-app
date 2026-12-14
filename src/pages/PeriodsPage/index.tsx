import { ButtonLink } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { PeriodListItem } from '../../components/PeriodListItem';
import { usePeriods } from '../../hooks/usePeriods';
import { describeRequestError } from '../../utils/describeRequestError';
import styles from './PeriodsPage.module.css';

export function PeriodsPage() {
  const periodsQuery = usePeriods();
  const periods = periodsQuery.data;

  return (
    <section className={styles.page} aria-labelledby="periods-title">
      <header className={styles.head}>
        <h1 id="periods-title" className={styles.title}>
          Periods
        </h1>
        <ButtonLink to="/periods/new">New period</ButtonLink>
      </header>

      {periodsQuery.isPending && (
        <p role="status" className={styles.status}>
          Loading periods…
        </p>
      )}

      {periodsQuery.isError && (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(periodsQuery.error, 'Could not load periods. Try again.')}
        </Notice>
      )}

      {periods !== undefined && periods.length === 0 && (
        <p className={styles.empty}>No periods yet. Start one with a budget and an end date.</p>
      )}

      {periods !== undefined && periods.length > 0 && (
        <ul className={styles.list}>
          {periods.map((period) => {
            return (
              <li key={period.id}>
                <PeriodListItem period={period} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import { useState } from 'react';
import {
  FINALIZE_BUTTON_LABEL,
  INCOMPLETE_PREFIX,
  MISSING_CSV_HINT,
  MISSING_MODAL_HINT,
  MISSING_ORDER_HINT,
  SUCCESS_OPERATION_MESSAGE,
} from './constants';
import { E2E_DATA_TEST_IDS } from '../../../shared/e2e/dataTestIds';
import styles from './ScenarioCompletionPanel.module.scss';
import type { ScenarioCompletionPanelProps } from './types';

export function ScenarioCompletionPanel({
  isOrderComplete,
  isModalComplete,
  isCsvComplete,
}: ScenarioCompletionPanelProps) {
  const [incompleteHint, setIncompleteHint] = useState<string | null>(null);
  const [isSuccessVisible, setSuccessVisible] = useState(false);

  function handleFinalizeClick() {
    const missingParts: string[] = [];
    if (!isOrderComplete) {
      missingParts.push(MISSING_ORDER_HINT);
    }
    if (!isModalComplete) {
      missingParts.push(MISSING_MODAL_HINT);
    }
    if (!isCsvComplete) {
      missingParts.push(MISSING_CSV_HINT);
    }
    if (missingParts.length > 0) {
      setIncompleteHint(`${INCOMPLETE_PREFIX} ${missingParts.join('; ')}.`);
      setSuccessVisible(false);
      return;
    }
    setIncompleteHint(null);
    setSuccessVisible(true);
  }

  return (
    <section className={styles.panel} aria-labelledby="scenario-completion-title">
      <h2 id="scenario-completion-title" className={styles.visuallyHidden}>
        Завершение сценариев
      </h2>
      <button
        className={styles.button}
        type="button"
        data-testid={E2E_DATA_TEST_IDS.scenarioFinalize}
        onClick={handleFinalizeClick}
      >
        {FINALIZE_BUTTON_LABEL}
      </button>
      {incompleteHint ? (
        <p className={styles.hint} role="alert">
          {incompleteHint}
        </p>
      ) : null}
      {isSuccessVisible ? (
        <p
          className={styles.success}
          role="status"
          data-testid={E2E_DATA_TEST_IDS.scenarioSuccess}
        >
          {SUCCESS_OPERATION_MESSAGE}
        </p>
      ) : null}
    </section>
  );
}

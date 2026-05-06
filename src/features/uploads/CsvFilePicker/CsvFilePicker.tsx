import { useId, useState, type ChangeEvent } from 'react';
import {
  CSV_FILE_INPUT_ACCEPT,
  CSV_FILE_INPUT_LABEL,
  INVALID_CSV_EXTENSION_MESSAGE,
} from './constants';
import { E2E_DATA_TEST_IDS } from '../../../shared/e2e/dataTestIds';
import styles from './CsvFilePicker.module.scss';
import type { CsvFilePickerProps } from './types';

const CSV_EXTENSION = '.csv';

function isCsvFileName(fileName: string): boolean {
  return fileName.toLowerCase().endsWith(CSV_EXTENSION);
}

export function CsvFilePicker({ onValidCsvSelected }: CsvFilePickerProps) {
  const inputId = useId();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setErrorMessage(null);
      return;
    }
    if (!isCsvFileName(file.name)) {
      setErrorMessage(INVALID_CSV_EXTENSION_MESSAGE);
      event.target.value = '';
      return;
    }
    setErrorMessage(null);
    onValidCsvSelected();
  }

  return (
    <div className={styles.wrapper}>
      <label className={styles.label} htmlFor={inputId}>
        {CSV_FILE_INPUT_LABEL}
      </label>
      <input
        id={inputId}
        className={styles.fileInput}
        type="file"
        accept={CSV_FILE_INPUT_ACCEPT}
        data-testid={E2E_DATA_TEST_IDS.csvFileInput}
        onChange={handleFileChange}
      />
      {errorMessage ? (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

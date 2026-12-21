import {
  dateTime,
  parseVisibilityRecord,
  type Diagnostic,
  type VisibilityRecord,
} from '@searchunveil/core';
import { useId, useMemo, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { exampleChecks } from '../samples/visibility.ts';
import { DiagnosticList } from './Diagnostics.tsx';
import { PairedVisibility } from './PairedVisibility.tsx';
import { WrappingSelect } from './WrappingSelect.tsx';
import { VisibilityReport } from './VisibilityReport.tsx';

export function SavedVisibility({ example = false }: { readonly example?: boolean }) {
  const { t } = useI18n();
  const id = useId();
  const [showExample, setShowExample] = useState(example);
  const [opened, setRecords] = useState<VisibilityRecord[]>([]);
  const records = useMemo(
    () => (showExample ? exampleChecks(t) : opened),
    [showExample, t, opened],
  );
  const [index, setIndex] = useState(0);
  const [issues, setIssues] = useState<readonly Diagnostic[]>([]);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const load = async (files: File[]) => {
    const request = ++latest.current;
    setShowExample(false);
    setRecords([]);
    setIssues([]);
    setFailed(false);
    setIndex(0);
    if (files.length > 2 || files.some((file) => file.size > 8 * 1024 * 1024)) {
      setFailed(true);
      return;
    }
    try {
      const batch = await Promise.all(files.map((file) => file.text()));
      if (request !== latest.current) return;
      const parsed = batch.map(parseVisibilityRecord);
      setIssues(parsed.flatMap((item) => item.diagnostics));
      const valid = parsed
        .flatMap((item) => (item.ok ? [item.value] : []))
        .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
      if (valid.length) {
        setRecords(valid);
        requestAnimationFrame(() => {
          if (request === latest.current)
            document.getElementById(id + (valid.length === 2 ? '-pair' : '-report'))?.focus();
        });
      }
    } catch {
      if (request === latest.current) setFailed(true);
    }
  };
  const record = records[index];
  return (
    <>
      <details class="panel report-reader">
        <summary>{t.t('ui.inspect.open')}</summary>
        <label for={id}>{t.t('ui.pair.input')}</label>
        <input
          id={id}
          type="file"
          ref={input}
          multiple
          accept=".json,application/json"
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = '';
            if (files.length) void load(files);
          }}
        />
        {failed && (
          <p role="alert" class="field-error">
            {t.t('ui.pair.input')}
          </p>
        )}
        {issues.length > 0 && (
          <div role="alert">
            <DiagnosticList diagnostics={issues} />
          </div>
        )}
      </details>
      {record && (
        <div class="imported-visibility">
          {records[0] && records[1] && (
            <PairedVisibility
              id={id + '-pair'}
              first={records[0]}
              second={records[1]}
              example={showExample}
            />
          )}
          <div class="report-picker">
            {records.length > 1 ? (
              <div class="field">
                <label for={id + '-select'}>{t.t('ui.pair.select')}</label>
                <WrappingSelect
                  id={id + '-select'}
                  value={String(index)}
                  onValueChange={(value) => {
                    setIndex(Number(value));
                  }}
                  options={records.map((item, i) => ({
                    value: String(i),
                    label: item.plan.brand.site,
                    detail: t.value(dateTime(item.startedAt)),
                  }))}
                />
              </div>
            ) : (
              <p>
                <bdi>{record.plan.brand.site}</bdi> · {t.value(dateTime(record.startedAt))}
              </p>
            )}
            <button
              type="button"
              class="button"
              onClick={() => {
                ++latest.current;
                setShowExample(false);
                setRecords([]);
                setIssues([]);
                input.current?.closest('details')?.setAttribute('open', '');
                input.current?.focus();
              }}
            >
              {t.t('ui.inspect.close')}
            </button>
          </div>
          {showExample && (
            <p class="local-note">
              <strong>{t.t('ui.visibility.example.demo')}</strong> ·{' '}
              {t.t('ui.visibility.example.simulated')}
            </p>
          )}
          <VisibilityReport record={record} headingId={id + '-report'} />
        </div>
      )}
    </>
  );
}

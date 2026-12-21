interface Props {
  readonly id?: string;
  readonly 'aria-invalid'?: boolean;
  readonly 'aria-describedby'?: string;
  readonly disabled?: boolean;
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    readonly detail?: string;
  }[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
}

/** Native pickers keep their keyboard, touch and screen reader behavior. A select's closed
 * label is always a single line, so give its visible text a separate, wrapping grid cell. */
export function WrappingSelect({ options, value, onValueChange, ...control }: Props) {
  const selected = options.find((item) => item.value === value);
  return (
    <span class="wrapping-select">
      <select
        {...control}
        value={value}
        onChange={(event) => {
          onValueChange(event.currentTarget.value);
        }}
      >
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
            {item.detail ? ` · ${item.detail}` : null}
          </option>
        ))}
      </select>
      <span class="wrapping-select__value" aria-hidden="true">
        <bdi>{selected?.label}</bdi>
        {selected?.detail && <span class="wrapping-select__detail">{selected.detail}</span>}
      </span>
    </span>
  );
}

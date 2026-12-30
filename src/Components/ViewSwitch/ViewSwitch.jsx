import './ViewSwitch.css'

/**
 * A slide switch from the side of the projector: a label printed at each end of
 * a slot, and a ribbed cap that sits at one end or the other.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {{value: string, label: string}[]} props.options  Exactly two: left, then right.
 * @param {string} props.label  Accessible name for the group.
 */
export default function ViewSwitch({ value, onChange, options, label }) {
  const [left, right] = options
  const position = value === right.value ? 1 : 0

  const option = ({ value: optionValue, label: optionLabel }) => (
    <button
      type="button"
      className="view-switch__option"
      aria-pressed={optionValue === value}
      onClick={() => onChange(optionValue)}
    >
      {optionLabel}
    </button>
  )

  return (
    <div className="view-switch" role="group" aria-label={label} style={{ '--position': position }}>
      {option(left)}
      {/* People press the cap itself and expect it to go to the other end. The
          labels already do that for keyboards and screen readers. */}
      <span
        className="view-switch__slot"
        aria-hidden="true"
        onClick={() => onChange(position === 0 ? right.value : left.value)}
      >
        <span className="view-switch__channel">
          <span className="view-switch__cap" />
        </span>
      </span>
      {option(right)}
    </div>
  )
}

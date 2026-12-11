import Field from "./Field";
import { cx } from "../../utils/cx";

export default function Input({ label, required, error, hint, as: Tag = "input", className = "", children, ...props }) {
  const id = props.id || props.name;
  return (
    <Field label={label} required={required} error={error} hint={hint} htmlFor={id}>
      <Tag id={id} className={cx("input", error && "input-error", className)} {...props}>
        {children}
      </Tag>
    </Field>
  );
}
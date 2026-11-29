// Inline, below-field validation message, matching the react-hook-form
// FormMessage style used by the AForm-based screens.
const AFieldError = ({ message }: { message?: string }) =>
  message ? <p className="text-destructive text-sm">{message}</p> : null;

export default AFieldError;

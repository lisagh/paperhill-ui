import { TextField, type TextFieldProps } from './TextField';

export type TextAreaProps = Omit<TextFieldProps, 'multiline' | 'numberOfLines'> & { rows?: number };

/** A TextField for more than one line. */
export const TextArea = ({ rows = 4, ...props }: TextAreaProps) => <TextField {...props} multiline numberOfLines={rows} />;

import clsx, { ClassValue } from 'clsx';
// Actually, standard clsx is enough if I am not using Tailwind.
// But I will stick to clsx for cleaner class manipulation.

export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

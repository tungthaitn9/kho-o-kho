import { startTransition } from "react";

/**
 * Gửi form qua useActionState mà KHÔNG xoá chữ đã nhập.
 * (Dùng <form action={…}> thì React tự làm trống các ô sau mỗi lần gửi, kể cả khi máy chủ báo lỗi.)
 */
export function submitKeepingValues(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}

/** Đưa con trỏ tới ô sai đầu tiên */
export const focusInvalid = (form: HTMLFormElement | null) =>
  form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();

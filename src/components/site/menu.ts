/** ヘッダーのメニューを開け閉めする。Escape で閉じ、ボタンに戻る */
export function setupMenu(head: HTMLElement) {
  const button = head.querySelector<HTMLButtonElement>('.menu');
  if (!button) return;
  const isOpen = () => head.classList.contains('open');
  const setOpen = (open: boolean) => {
    head.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '閉じる' : 'メニュー';
  };
  button.addEventListener('click', () => setOpen(!isOpen()));
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
}

/** ヘッダーのメニューを開け閉めする。Escape で閉じてボタンに戻る。リンクを押したときも閉じる */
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
  // 同じページの中へのリンクでは画面が切り替わらず、開いたままだと行き先が隠れる
  head.addEventListener('click', (event) => {
    if (isOpen() && (event.target as Element).closest('a')) setOpen(false);
  });
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
}

export function NotFoundPage() {
  return (
    <section className="title" style={{ paddingBottom: 'var(--sec)' }}>
      <h1 className="big">ページが見つかりません</h1>
      <p>アドレスが変わったか、入力に誤りがある可能性があります。</p>
      <p>
        <a className="btn" href="/">
          トップページへ
        </a>
      </p>
    </section>
  );
}

// メニューとフッターのリンク
export const nav = [
  { label: 'サービス', href: '/services/' },
  { label: '施工例', href: '/works/' },
  { label: '流れと保証', href: '/flow/' },
  { label: '法人・土地', href: '/business/' },
  { label: '会社案内', href: '/company/' },
  { label: 'お知らせ', href: '/news/' },
  { label: '採用情報', href: '/recruit/' },
];

export const sitemap: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: '住まいの工事',
    links: [
      { label: 'サービス', href: '/services/' },
      { label: '太陽光・蓄電池', href: '/solar/' },
      { label: '外壁・屋根', href: '/services/exterior/' },
      { label: '内装・水まわり', href: '/services/interior/' },
      { label: '外構・お庭', href: '/services/garden/' },
      { label: '給湯・浄水', href: '/services/energy/' },
      { label: 'かんたん発電試算', href: '/solar/estimate/' },
      { label: '太陽光の検討ガイド', href: '/solar/guide/' },
      { label: '傷みの見分け方', href: '/check/' },
      { label: '施工例', href: '/works/' },
      { label: '工事の流れと保証', href: '/flow/' },
      { label: '点検サポート', href: '/support/' },
      { label: '訪問を受けた方へ', href: '/visit/' },
    ],
  },
  {
    title: '法人・土地',
    links: [
      { label: '法人・土地のご相談', href: '/business/' },
      { label: '産業用太陽光', href: '/business/industrial-solar/' },
      { label: '系統用蓄電池', href: '/business/energy-storage/' },
      { label: 'Non-FIT太陽光', href: '/business/non-fit/' },
      { label: '電力契約の見直し', href: '/business/power/' },
      { label: '土地の活用', href: '/land/' },
    ],
  },
  {
    title: '会社',
    links: [
      { label: '会社案内', href: '/company/' },
      { label: 'サステナビリティ', href: '/sustainability/' },
      { label: 'お知らせ', href: '/news/' },
      { label: '個人情報保護方針', href: '/privacy/' },
    ],
  },
  {
    title: '募集',
    links: [
      { label: '採用情報', href: '/recruit/' },
      { label: '応募フォーム', href: '/recruit/entry/' },
      { label: '代理店・協力会社', href: '/partners/' },
      { label: 'お問い合わせ', href: '/contact/' },
    ],
  },
];

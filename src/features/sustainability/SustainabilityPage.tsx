import { Hero } from '@/components/Hero';
import { Rows } from '@/components/Rows';
import { esg, goals } from '@/data/sustainability';
import { classes } from '@/lib/classes';

export function SustainabilityPage() {
  return (
    <>
      <Hero
        image="yard"
        alt="カーポートとウッドデッキのある住宅模型の前庭"
        lead="今ある家を直しながら長く使うことを、仕事の中心に置きます。"
      >
        <span className="nb">家を長く、</span>
        <span className="nb">使う。</span>
      </Hero>
      <section className="sec" id="sdgs">
        <h2 className="big">SDGsへの取り組み</h2>
        <ul className="goals">
          {goals.map((goal) => (
            <li key={goal.n}>
              <span className="no">{goal.n}</span>
              <div>
                <h3>{goal.name}</h3>
                <p>{goal.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="small">数字はSDGs（持続可能な開発目標）の目標の番号です。</p>
      </section>
      {esg.map((policy, i) => (
        <section key={policy.id} className={classes('split', i === 0 && 'pale', i === 2 && 'ink')} id={policy.id}>
          <h2 className="big">{policy.name}</h2>
          <div>
            <Rows rows={policy.items} />
          </div>
        </section>
      ))}
      <section className="more">
        <h2>活動の記録</h2>
        <p>地域での活動は、始まりしだいお知らせに掲載します。</p>
        <a className="text" href="/news/">
          お知らせを見る
        </a>
      </section>
    </>
  );
}

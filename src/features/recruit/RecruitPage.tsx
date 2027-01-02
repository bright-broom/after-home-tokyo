import { Faq } from '@/components/Faq';
import { Hero } from '@/components/Hero';
import { Points } from '@/components/Points';
import { Rows } from '@/components/Rows';
import { hiring, jobs, jobTerms, recruitFaq } from '@/data/recruit';
import type { Pair } from '@/data/types';

const terms: Pair[] = [['勤務地', '東京都豊島区（予定）'], ...jobTerms.map((term): Pair => [term, '準備中'])];

export function RecruitPage() {
  return (
    <>
      <Hero
        image="n-sales"
        alt="屋根の太陽光パネルを指しながら、家の前でご夫婦に説明する営業の担当者"
        lead="太陽光・蓄電池の営業を中心に、東京の新しい拠点をはじめから一緒につくる人を探します。"
        soon="募集の開始は準備中です。"
      >
        <span className="nb">家に長く、</span>
        <span className="nb">関わる仕事。</span>
      </Hero>
      <section className="split">
        <h2 className="big">私たちの仕事</h2>
        <div>
          <p className="lead">
            太陽光・蓄電池のご提案を中心に、給湯、水まわり、外壁、屋根、外構の工事と点検も、住まいごとに組み合わせます。契約して終わりにせず、工事の後も同じお客様のお宅に伺います。
          </p>
        </div>
      </section>
      <section className="sec pale" id="jobs">
        <h2 className="big">職種</h2>
        <ul className="pts jobs">
          {jobs.map((job) => (
            <li key={job.name}>
              <h3>{job.name}</h3>
              <p>{job.text}</p>
              <ul>
                {job.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
      <section className="split" id="terms">
        <h2 className="big">募集要項</h2>
        <div>
          <Rows rows={terms} />
        </div>
      </section>
      <section className="sec ink">
        <h2 className="big">選考の流れ（予定）</h2>
        <Points items={hiring} numbered />
      </section>
      <section className="split" id="people">
        <h2 className="big">働く人の紹介</h2>
        <div>
          <p className="lead">社員のインタビューと、仕事の様子を伝える動画は準備中です。</p>
        </div>
      </section>
      <Faq items={recruitFaq} />
      <section className="more">
        <h2>ご応募と、応募前のご相談</h2>
        <a className="btn" href="/recruit/entry/">
          応募フォーム
        </a>
      </section>
    </>
  );
}

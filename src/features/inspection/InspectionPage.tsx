import { Rows } from '@/components/Rows';
import { days, signs } from '@/data/inspection';
import { classes } from '@/lib/classes';
import { SignFigure } from './SignFigure';

const places = ['外壁', '屋根', '室内'] as const;

export function InspectionPage() {
  return (
    <>
      <section className="title">
        <h1 className="giant">
          <span className="nb">傷みの</span>
          <span className="nb">見分け方</span>
        </h1>
        <p>
          地面と室内から見て分かるものを集めました。屋根やはしごには上がらないでください。落ちる事故が起きています。
        </p>
        <nav className="jumpto" aria-label="このページの内容">
          {places.map((place) => (
            <a key={place} href={`#${place}`}>
              {place}
            </a>
          ))}
          <a href="#days">工事の日数</a>
        </nav>
      </section>
      {places.map((place, i) => (
        <section key={place} className={classes('sec', i % 2 === 1 && 'pale')} id={place}>
          <h2 className="big">{place}</h2>
          <ul className="signs">
            {signs
              .filter((sign) => sign.place === place)
              .map((sign) => (
                <li key={sign.id}>
                  <SignFigure id={sign.id} name={sign.name} />
                  <h3>{sign.name}</h3>
                  <p className={classes('urge', sign.soon && 'soon')}>
                    {sign.soon ? '早めに見てもらう' : '様子を見ながら検討'}
                  </p>
                  <p>{sign.look}</p>
                  <p>{sign.why}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <section className="split ink" id="days">
        <h2 className="big">
          工事の日数の
          <br />
          目安
        </h2>
        <div>
          <p className="lead">
            一般的な戸建ての場合です。天候と家の状態で変わるため、実際の日数はお見積もりのときにご確認ください。
          </p>
          <Rows rows={days} />
        </div>
      </section>
      <section className="more">
        <h2>写真を見せて相談する</h2>
        <p>
          気になる場所の写真を、お問い合わせフォームに添付できます。離れた場所から1枚、近くから1枚あると状態が伝わります。
        </p>
        <a className="btn" href="/contact/">
          写真を付けて相談する
        </a>
      </section>
    </>
  );
}

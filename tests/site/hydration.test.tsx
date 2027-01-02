import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import type { ReactElement } from 'react';
import { expect, test, vi } from 'vitest';
import { news } from '@/data/news';
import { solarChecks } from '@/data/solar';
import { works } from '@/data/works';
import { ContactForm } from '@/features/contact/ContactForm';
import { BusinessSlides } from '@/features/home/BusinessSlides';
import { PhotoHouse } from '@/features/home/PhotoHouse';
import { NewsPage } from '@/features/news/NewsPage';
import { WallColor } from '@/features/services/WallColor';
import { Checklist } from '@/features/solar/Checklist';
import { Estimate } from '@/features/solar/Estimate';
import { SceneVideo } from '@/features/solar/SceneVideo';
import { EnergyFlow } from '@/features/solar/EnergyFlow';
import { Savings } from '@/features/solar/Savings';
import { SolarSentence } from '@/features/solar/SolarSentence';
import { CoolingOff } from '@/features/visit/CoolingOff';
import { WorksPage } from '@/features/works/WorksPage';

// jsdom にない、大きさと画面内の位置を調べる機能を補う
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', Observer);
vi.stubGlobal('IntersectionObserver', Observer);
HTMLImageElement.prototype.decode = () => Promise.resolve();
HTMLMediaElement.prototype.pause = () => {};
// ブラウザは muted 属性を読んで音を消すが、jsdom は読まない
Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
  get(this: HTMLMediaElement) {
    return this.hasAttribute('muted');
  },
});
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));

const picture = { src: '/a.webp', srcSet: '/a.webp 640w', width: 640, height: 480 };
const islands: Record<string, ReactElement> = {
  ContactForm: <ContactForm phone={null} paused />,
  PhotoHouse: <PhotoHouse />,
  BusinessSlides: (
    <BusinessSlides
      slides={['外壁', '内装', '外構', '電化'].map((name) => ({
        name,
        text: '塗り替え',
        alt: '家',
        href: '/a/',
        picture: { ...picture, sizes: '82vw' },
        avif: '/a.avif 1w',
      }))}
    />
  ),
  SceneVideo: <SceneVideo name="sunny" label="晴れの日の家" />,
  NewsPage: <NewsPage items={news} />,
  WorksPage: <WorksPage pictures={Object.fromEntries(works.map((work) => [work.image, picture]))} />,
  WallColor: <WallColor picture={picture} />,
  Checklist: <Checklist sections={solarChecks} />,
  Estimate: <Estimate />,
  EnergyFlow: <EnergyFlow picture={picture} avif="/a.avif 1w" sizes="100vw" />,
  Savings: <Savings start={{ kwh: '5000', use: '40', yen: '31', cost: '130' }} />,
  SolarSentence: <SolarSentence />,
  CoolingOff: <CoolingOff />,
};

// 食い違うと、React が HTML を作り直して画面がちらつき、入力も消える
test.each(Object.entries(islands))('%s は、ビルドした HTML をそのまま引き継げる', async (_, element) => {
  const container = document.createElement('div');
  document.body.append(container);
  container.innerHTML = renderToString(element);
  const onRecoverableError = vi.fn();
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  const root = await act(async () => hydrateRoot(container, element, { onRecoverableError }));
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(
    consoleError.mock.calls.filter(([message]) => /hydrat|did not match|unique "key"/i.test(String(message))),
  ).toEqual([]);
  await act(async () => root.unmount());
  container.remove();
  consoleError.mockRestore();
});

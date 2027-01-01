import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import type { ReactElement } from 'react';
import { expect, test, vi } from 'vitest';
import { news } from '@/data/news';
import { solarChecks } from '@/data/solar';
import { works } from '@/data/works';
import { ContactForm } from '@/features/contact/ContactForm';
import { HouseGrand } from '@/features/house3d/HouseGrand';
import { RoofStage } from '@/features/house3d/RoofStage';
import { NewsPage } from '@/features/news/NewsPage';
import { WallColor } from '@/features/services/WallColor';
import { Checklist } from '@/features/solar/Checklist';
import { Estimate } from '@/features/solar/Estimate';
import { Savings } from '@/features/solar/Savings';
import { SolarSentence } from '@/features/solar/SolarSentence';
import { CoolingOff } from '@/features/visit/CoolingOff';
import { WorksPage } from '@/features/works/WorksPage';

vi.mock('@/features/house3d/createHouse', () => ({ createHouse: () => new Promise(() => {}) }));
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));

const picture = { src: '/a.webp', srcSet: '/a.webp 640w', width: 640, height: 480 };
const islands: Record<string, ReactElement> = {
  ContactForm: <ContactForm phone={null} paused />,
  HouseGrand: <HouseGrand />,
  RoofStage: <RoofStage />,
  NewsPage: <NewsPage items={news} />,
  WorksPage: <WorksPage pictures={Object.fromEntries(works.map((work) => [work.image, picture]))} />,
  WallColor: <WallColor picture={picture} />,
  Checklist: <Checklist sections={solarChecks} />,
  Estimate: <Estimate />,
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

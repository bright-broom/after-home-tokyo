import { useState, type CSSProperties } from 'react';
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components';
import { UiProvider } from '@/components/ui/UiProvider';
import { HousePhoto } from '@/components/house/HousePhoto';

/** 工事の前と後。同じ場所から撮った2枚の境目を、指や矢印キーで動かして見比べる */
export function BeforeAfter() {
  const [at, setAt] = useState(72);
  return (
    <UiProvider>
      <Slider
        className="compare"
        aria-label="工事の前と後の境目"
        value={at}
        onChange={setAt}
        style={{ '--at': `${at}%` } as CSSProperties}
      >
        <SliderTrack className="compare-track">
          <HousePhoto name="new" alt="工事のあとの家。白い外壁、黒い屋根と太陽光パネル、木の玄関、カーポート" />
          <div className="old">
            <HousePhoto name="old" alt="工事の前の家。さびた屋根、汚れてひびの入った外壁、草の伸びた庭" />
          </div>
          <span className="side l">工事の前</span>
          <span className="side r">工事のあと</span>
          <SliderThumb className="compare-thumb" />
        </SliderTrack>
      </Slider>
    </UiProvider>
  );
}

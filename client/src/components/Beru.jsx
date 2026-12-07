export default function Beru({ aura }) {
  return (
    <span className="beru-art" style={{ '--beru-aura': aura }} aria-hidden="true">
      <span className="beru-art__aura" />
      <img className="beru-art__form beru-art__form--deadly" src="/beru-deadly.png" alt="" draggable="false" />
      <img className="beru-art__form beru-art__form--chill" src="/beru-chill.png" alt="" draggable="false" />
      <img className="beru-art__form beru-art__form--drama" src="/beru-drama.png" alt="" draggable="false" />
      <img className="beru-art__form beru-art__form--pout" src="/beru-pout.png" alt="" draggable="false" />
    </span>
  );
}

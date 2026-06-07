'use client'

export function InstrumentFrame() {
  return (
    <div className="frame">
      <div className="edge top" />
      <div className="edge bottom" />
      <div className="edge left" />
      <div className="edge right" />
      <div className="corner tl" />
      <div className="corner tr" />
      <div className="corner bl" />
      <div className="corner br" />
      <div className="coord" style={{ top: 13, left: '24%' }}>04ʰ</div>
      <div className="coord" style={{ top: 13, left: '50%' }}>08ʰ</div>
      <div className="coord" style={{ top: 13, left: '76%' }}>12ʰ</div>
      <div className="coord" style={{ left: 13, top: '28%' }}>+45°</div>
      <div className="coord" style={{ left: 13, top: '50%' }}>00°</div>
      <div className="coord" style={{ left: 13, top: '72%' }}>−45°</div>
      <div className="reticle"><i /></div>
    </div>
  )
}

import { useState, useEffect, useCallback } from 'react';
import { SquareMousePointer } from 'lucide-react';
import { ButtonGroup, ToggleButton } from 'react-bootstrap';

import Single from './component/single';
import Multi from './component/multi';

function App() {
  //single
  const [radioValue, setRadioValue] = useState('1');
  const [position, setPosition] = useState({ x: 292, y: 270 })
  const [loopType, setLoopType] = useState("infinity")
  const [clickType, setClickType] = useState("left")
  const [timer, setTimer] = useState({ hour: 0, minute: 0, second: 0 })
  const [cycle, setCycle] = useState(0)
  const [delay, setDelay] = useState(500)

  //multi
  const [multiRecords, setMultiRecords] = useState([])
  const [multiLoopType, setMultiLoopType] = useState("infinity")
  const [multiTimer, setMultiTimer] = useState({ hour: 0, minute: 0, second: 0 })
  const [multiCycle, setMultiCycle] = useState(0)

  const radios = [
    { name: 'Single Target', value: '1' },
    { name: 'Multi Target', value: '2' },
  ];

  const handleStart = useCallback((mode) => {
    if (mode === "single") {
      window.ipc.singleStart({
        position,
        delay,
        loopType,
        cycle,
        timer,
        clickType
      })
    } else if (mode === "multi") {
      window.ipc.multiStart({
        records: multiRecords,
        loopType: multiLoopType,
        cycle: multiCycle,
        timer: multiTimer,
      })
    }
  }, [position, delay, loopType, cycle, timer, clickType, multiRecords, multiLoopType, multiCycle, multiTimer]);

  useEffect(() => {
    const unsubscribe = window.ipc.onRequestStart(() => {
      if (radioValue === "1") {
        handleStart("single")
      } else if (radioValue === "2") {
        handleStart("multi")
      }
    })

    return () => unsubscribe?.()
  }, [radioValue, handleStart])

  return (
    <>
      <div className="title">
        <SquareMousePointer size={30} />
        <h1 className="winky-rough-title mt-2">JS Auto Clicker</h1>
      </div>

      <div className="mode-container">
        <ButtonGroup>
          {radios.map((radio, idx) => (
            <ToggleButton
              key={idx}
              id={`radio-${idx}`}
              type="radio"
              variant={idx % 2 ? 'outline-primary' : 'outline-success'}
              name="radio"
              value={radio.value}
              checked={radioValue === radio.value}
              onChange={(e) => setRadioValue(e.currentTarget.value)}
            >
              {radio.name}
            </ToggleButton>
          ))}
        </ButtonGroup>
      </div>

      {radioValue === '1' && <Single
        position={position}
        onPosition={setPosition}
        loop={loopType}
        onLoop={setLoopType}
        click={clickType}
        onClickType={setClickType}
        timer={timer}
        onTimer={setTimer}
        cycle={cycle}
        onCycle={setCycle}
        delay={delay}
        onDelay={setDelay}
        handleStart={() => handleStart("single")}
      />}
      {radioValue === '2' && <Multi
        records={multiRecords}
        onRecords={setMultiRecords}
        loop={multiLoopType}
        onLoop={setMultiLoopType}
        timer={multiTimer}
        onTimer={setMultiTimer}
        cycle={multiCycle}
        onCycle={setMultiCycle}
        handleStart={() => handleStart("multi")}
      />}
    </>
  )
}

export default App

import { useState } from "react";
import { Button, Col, Card, Row, Form, ButtonGroup, ToggleButton } from "react-bootstrap";
import { PencilSparkles } from "lucide-react";

function Single({ position, onPosition, loop, onLoop, click, onClickType, timer, onTimer, cycle, onCycle, delay, onDelay, handleStart }) {

    const [recorder, setRecorder] = useState("Not Recording")

    const loopOptions = [
        { name: 'Infinity', value: 'infinity' },
        { name: 'Cycle', value: 'cycle' },
        { name: 'Timer', value: 'timer' },
    ]

    const handleRecord = () => {
        setRecorder("Click on destination to record position!")
        window.ipc.pickPosition()

        window.ipc.onPicked((positionX, positionY) => {
            onPosition({ x: positionX, y: positionY })
            setRecorder("Not Recording")
        })
    }

    const handleStop = () => {
        window.ipc.stop()
    }

    return (
        <>
            <div className="d-flex justify-content-center align-items-center gap-2">
                <Row>
                    <Col>
                        <Card style={{ width: "20rem" }}>
                            <Card.Header className="fs-5 winky-rough-title">Delay</Card.Header>
                            <Card.Body>
                                <Form.Group className="mb-3" controlId="formBasicEmail">
                                    <Form.Label>Delay (ms)</Form.Label>
                                    <Form.Control type="number" placeholder="Enter delay" value={delay} onChange={(e) => onDelay(Number(e.target.value))} />
                                </Form.Group>
                                <div className="action d-flex justify-content-center align-items-center gap-2">
                                    <Button variant="success" onClick={handleStart}>Start</Button>
                                    <Button variant="danger" onClick={handleStop}>Stop</Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col>
                        <Card style={{ width: "20rem" }}>
                            <Card.Header className="fs-5 winky-rough-title">Setting</Card.Header>
                            <Card.Body>
                                <div className="recorder-position d-flex flex-column align-items-center">
                                    <div className="d-flex flex-column gap-2">
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="positionX" style={{ width: "20px" }}>X:</label>
                                            <input type="number" id="positionX" className="pos-X form-control" style={{ width: "80px" }} value={position.x} onChange={(e) => onPosition({ ...position, x: Number(e.target.value) })} />
                                            <Button className="pickPos d-flex justify-content-center align-items-center" variant="secondary" onClick={handleRecord}><PencilSparkles size={18} /></Button>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="positionY" style={{ width: "20px" }}>Y:</label>
                                            <input type="number" id="positionY" className="pos-Y form-control" style={{ width: "80px" }} value={position.y} onChange={(e) => onPosition({ ...position, y: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                    <div className="picker-state">
                                        <p className="pick-state mt-3">{recorder}</p>
                                    </div>
                                </div>
                                <div className="loop-option">
                                    <ButtonGroup>
                                        {loopOptions.map((radio, idx) => (
                                            <ToggleButton
                                                key={idx}
                                                id={`loop-radio-${idx}`}
                                                type="radio"
                                                variant='outline-primary'
                                                name="loop"
                                                value={radio.value}
                                                checked={loop === radio.value}
                                                onChange={(e) => onLoop(e.currentTarget.value)}
                                            >
                                                {radio.name}
                                            </ToggleButton>
                                        ))}
                                    </ButtonGroup>
                                    <div className="cycle">
                                        <div className={`timer-container d-flex flex-column align-items-center ${loop === 'cycle' ? 'd-block' : 'd-none'}`}>
                                            <div className="d-flex flex-column gap-2 mt-2">
                                                <div className="d-flex align-items-center gap-2">
                                                    <label htmlFor="cycle">Cycle:</label>
                                                    <input type="number" id="cycle" className="form-control" style={{ width: "80px" }} value={cycle} onChange={(e) => onCycle(Number(e.target.value))} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`timer-container d-flex flex-column align-items-center ${loop === 'timer' ? 'd-block' : 'd-none'}`}>
                                        <div className="d-flex flex-column gap-2 mt-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <label htmlFor="hour" style={{ width: "20px" }}>H:</label>
                                                <input type="number" id="hour" className="form-control" style={{ width: "80px" }} value={timer.hour} onChange={(e) => onTimer({ ...timer, hour: Number(e.target.value) })} />
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <label htmlFor="minute" style={{ width: "20px" }}>M:</label>
                                                <input type="number" id="minute" className="form-control" style={{ width: "80px" }} value={timer.minute} onChange={(e) => onTimer({ ...timer, minute: Number(e.target.value) })} />
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <label htmlFor="second" style={{ width: "20px" }}>S:</label>
                                                <input type="number" id="second" className="form-control" style={{ width: "80px" }} value={timer.second} onChange={(e) => onTimer({ ...timer, second: Number(e.target.value) })} />
                                            </div>
                                        </div>
                                        <div className="timer-info mt-2 lh-1">
                                            <p className="description">Set timer to auto stop the clicker</p>
                                            <p className="timer">{timer.hour}:{timer.minute}:{timer.second}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="click-type mt-4 d-flex justify-content-center align-items-center gap-2">
                                    <ButtonGroup>
                                        <ToggleButton
                                            key="left"
                                            id="leftClick"
                                            type="radio"
                                            variant='outline-primary'
                                            name="clickType"
                                            value="left"
                                            checked={click === "left"}
                                            onChange={(e) => onClickType(e.currentTarget.value)}
                                        >
                                            Left Click
                                        </ToggleButton>
                                        <ToggleButton
                                            key="right"
                                            id="rightClick"
                                            type="radio"
                                            variant='outline-primary'
                                            name="clickType"
                                            value="right"
                                            checked={click === "right"}
                                            onChange={(e) => onClickType(e.currentTarget.value)}
                                        >
                                            Right Click
                                        </ToggleButton>
                                    </ButtonGroup>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>
        </>
    )
}
export default Single
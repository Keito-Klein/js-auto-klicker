import { useState } from "react";
import { Row, Col, Card, ButtonGroup, ToggleButton, Button, Form, ListGroup, Container } from "react-bootstrap";
import { PencilSparkles, MapPinPlus, Play, OctagonMinus, Trash } from "lucide-react";

const Multi = ({ records, onRecords, loop, onLoop, timer, onTimer, cycle, onCycle, handleStart }) => {
    const [delay, setDelay] = useState(500)
    const [position, setPosition] = useState({ x: 292, y: 270 })
    const [clickType, setClickType] = useState("left")
    const [recorder, setRecorder] = useState("Not Recording")

    const handleRecord = () => {
        setRecorder("Click on destination to record position!")
        window.ipc.pickPosition()

        window.ipc.onPicked((positionX, positionY) => {
            setPosition({ x: positionX, y: positionY })
            setRecorder("Not Recording")
        })
    }

    const addRecord = () => {
        onRecords((prev) => [...prev, {
            id: prev.length ? prev[prev.length - 1].id + 1 : 1,
            position: position,
            delay: delay,
            clickType: clickType
        }])
    }

    const deleteRecord = (id) => {
        onRecords((prev) => prev.filter(record => record.id !== id))
    }

    const loopOptions = [
        { name: 'Infinity', value: 'infinity' },
        { name: 'Cycle', value: 'cycle' },
        { name: 'Timer', value: 'timer' },
    ]

    const handleStop = () => {
        window.ipc.stop()
    }

    return (
        <>
            <div className="d-flex justify-content-center align-items-center gap-1">
                <Row>
                    <Col>
                        <Card style={{ width: "20rem", height: "15.3rem" }}>
                            <Card.Header className="fs-5 winky-rough-title">Click Position</Card.Header>
                            <Card.Body>
                                <div className="recorder-position d-flex flex-column align-items-centerS">
                                    <div className="d-flex flex-column gap-2">
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="positionX" style={{ width: "20px" }}>X:</label>
                                            <input type="number" id="positionX" className="pos-X form-control" style={{ width: "80px" }} value={position.x} onChange={(e) => setPosition({ ...position, x: e.target.value })} />
                                            <Button className="pickPos d-flex justify-content-center align-items-center" variant="secondary" onClick={handleRecord}><PencilSparkles size={18} /></Button>
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="positionY" style={{ width: "20px" }}>Y:</label>
                                            <input type="number" id="positionY" className="pos-Y form-control" style={{ width: "80px" }} value={position.y} onChange={(e) => setPosition({ ...position, y: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="picker-state">
                                        <p className="pick-state mt-3">{recorder}</p>
                                    </div>
                                </div>

                            </Card.Body>
                        </Card>
                    </Col>
                    <Col>
                        <Card style={{ width: "20rem", height: "15.3rem" }}>
                            <Card.Header className="fs-5 winky-rough-title">Delay to Next Click</Card.Header>
                            <Card.Body>
                                <Form.Group className="mb-3" controlId="formBasicEmail">
                                    <Form.Label>Delay (ms)</Form.Label>
                                    <Form.Control type="number" placeholder="Enter delay" value={delay} onChange={(e) => setDelay(Number(e.target.value))} />
                                </Form.Group>
                                <label htmlFor="clickType">Mouse Button</label>
                                <ButtonGroup className="mt-3">
                                    <ToggleButton
                                        key="left"
                                        id="leftClick"
                                        type="radio"
                                        variant='outline-primary'
                                        name="clickType"
                                        value="left"
                                        checked={clickType === "left"}
                                        onChange={(e) => setClickType(e.currentTarget.value)}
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
                                        checked={clickType === "right"}
                                        onChange={(e) => setClickType(e.currentTarget.value)}
                                    >
                                        Right Click
                                    </ToggleButton>
                                </ButtonGroup>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>

            <Container className="d-flex justify-content-center mt-2">
                <Row style={{ width: "calc(40rem + var(--bs-gutter-x))" }}>
                    <Col xs={12} className="mb-2">
                        <div className="d-grid gap-2">
                            <Button variant="primary" size="lg" onClick={addRecord}><MapPinPlus size={18} /> Add Click Map</Button>
                        </div>
                    </Col>
                    <Col xs={12} className="mb-2">
                        <div className="d-grid gap-2">
                            <Button variant="success" size="lg" onClick={handleStart}><Play size={18} /> Start</Button>
                        </div>
                    </Col>
                    <Col xs={12} className="mb-5">
                        <div className="d-grid gap-2">
                            <Button variant="danger" size="lg" onClick={handleStop}><OctagonMinus size={18} /> Stop</Button>
                        </div>
                    </Col>
                    <Col xs={12} className="mb-3">
                        <Card>
                            <Card.Header className="fs-5 winky-rough-title">Loop Setting</Card.Header>
                            <Card.Body>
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
                                    <div className="d-flex  justify-content-center gap-2 mt-2">
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="hour" style={{ width: "20px" }}>H:</label>
                                            <input type="number" id="hour" className="form-control" min="0" style={{ width: "60px" }} value={timer.hour} onChange={(e) => onTimer({ ...timer, hour: Number(e.target.value) })} />
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="minute" style={{ width: "20px" }}>M:</label>
                                            <input type="number" id="minute" className="form-control" min="0" max="59" style={{ width: "60px" }} value={timer.minute} onChange={(e) => onTimer({ ...timer, minute: Number(e.target.value) })} />
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <label htmlFor="second" style={{ width: "20px" }}>S:</label>
                                            <input type="number" id="second" className="form-control" min="0" max="59" style={{ width: "60px" }} value={timer.second} onChange={(e) => onTimer({ ...timer, second: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                    <div className="timer-info mt-2 lh-1">
                                        <p className="description">Set timer to auto stop the clicker</p>
                                        <p className="timer">{timer.hour}:{timer.minute}:{timer.second}</p>
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col xs={12}>
                        <Card>
                            <Card.Header className="fs-6 fw-semibold">Click Map</Card.Header>
                            <ListGroup variant="flush">
                                {records.length === 0 ? (
                                    <ListGroup.Item className="text-muted text-center py-4">
                                        Belum ada click map. Tambahkan satu dulu untuk memulai.
                                    </ListGroup.Item>
                                ) : records.map((record) => (
                                    <ListGroup.Item key={record.id} className="py-3">
                                        <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                                <span className="badge text-bg-primary rounded-pill px-2 py-2">#{record.id}</span>
                                                <div className="d-flex flex-column">
                                                    <small className="text-uppercase text-muted mb-1">Position</small>
                                                    <span className="fw-semibold">{record.position.x}, {record.position.y}</span>
                                                </div>
                                                <div className="d-flex flex-column">
                                                    <small className="text-uppercase text-muted mb-1">Delay</small>
                                                    <span className="text-muted">{record.delay} ms</span>
                                                </div>
                                                <div className="d-flex flex-column">
                                                    <small className="text-uppercase text-muted mb-1">Button</small>
                                                    <span className="text-muted text-capitalize">{record.clickType}</span>
                                                </div>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button variant="outline-primary" size="sm" aria-label="Edit click map">
                                                    <PencilSparkles size={18} />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" onClick={() => deleteRecord(record.id)} aria-label="Delete click map">
                                                    <Trash size={18} />
                                                </Button>
                                            </div>
                                        </div>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </Card>
                    </Col>
                </Row>
            </Container>

        </>
    )
}

export default Multi